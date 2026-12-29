import { BaseProvider } from './baseProvider.js';

/** Genuine live-event ticket inventory adapter (e.g. District / Eventbrite partner API). */
export class EventProvider extends BaseProvider {
  constructor() {
    super({ category: 'event', displayName: 'Event Provider', configKey: 'EVENT_PROVIDER' });
  }

  normalize(payload) {
    const rows = Array.isArray(payload) ? payload : payload.data || payload.events || [];
    return rows.map((row) => ({
      id: String(row.id),
      title: row.title || '',
      category: row.category || '',
      date: row.date || '',
      time: row.time || '',
      venue: row.venue || '',
      city: row.city || '',
      image: row.image || '',
      description: row.description || '',
      organizer: row.organizer || '',
      rating: Number(row.rating ?? 0),
      tags: row.tags || [],
      ticketTiers: row.ticketTiers || [],
      inventorySource: 'provider',
    }));
  }

  async search({ city, category, query, date } = {}) {
    if (!this.isConfigured()) return super.search();
    return this.request('events/search', { city, category, query, date });
  }
}
