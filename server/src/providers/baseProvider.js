import { serviceUnavailable } from '../lib/errors.js';
import { env } from '../config/env.js';

/**
 * Base class for genuine provider adapters.
 *
 * Adapters are inactive until their credentials/endpoint are configured via environment
 * variables. Searching an unconfigured provider returns 503 with a clear message and
 * NEVER falls back to simulated preview inventory as if it were live availability.
 */
export class BaseProvider {
  constructor({ category, displayName, configKey }) {
    this.category = category;
    this.displayName = displayName;
    this.configKey = configKey;
    this.config = env.providers[category] || { apiKey: '', endpoint: '' };
  }

  isConfigured() {
    return Boolean(this.config.apiKey && this.config.endpoint);
  }

  health() {
    return {
      category: this.category,
      name: this.displayName,
      configured: this.isConfigured(),
      status: this.isConfigured() ? 'ready' : 'not_configured',
      inventorySource: this.isConfigured() ? 'provider' : 'preview',
      docs: `Set ${this.configKey}_API_KEY and ${this.configKey}_ENDPOINT to activate.`,
    };
  }

  async request(path, params = {}) {
    const url = new URL(path, this.config.endpoint.replace(/\/?$/, '/'));
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(url.toString(), {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
          'X-TicketNova-Category': this.category,
        },
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`Upstream ${this.displayName} provider returned HTTP ${response.status}.`);
      }
      const payload = await response.json();
      if (!payload || typeof payload !== 'object') {
        throw new Error(`Unexpected response shape from ${this.displayName} provider.`);
      }
      const items = this.normalize(payload);
      if (!Array.isArray(items)) {
        throw new Error(`${this.displayName} provider did not return a listing array.`);
      }
      return {
        source: 'provider',
        provider: this.displayName,
        category: this.category,
        fetchedAt: new Date().toISOString(),
        items,
      };
    } catch (err) {
      if (err.name === 'AbortError') {
        throw serviceUnavailable(`${this.displayName} provider timed out. No preview inventory was substituted.`, {
          category: this.category,
        });
      }
      throw serviceUnavailable(err.message || `${this.displayName} provider is unavailable.`, {
        category: this.category,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  /** Override in each adapter to map the upstream API response to TicketNova listing shape. */
  normalize() {
    throw new Error(`${this.displayName} adapter must implement normalize().`);
  }

  async search() {
    if (!this.isConfigured()) {
      throw serviceUnavailable(
        `${this.displayName} provider is not configured. Preview catalog results are not live availability.`,
        { category: this.category, inventorySource: 'preview' },
      );
    }
    return this.request('search', {});
  }
}
