import { BaseProvider } from './baseProvider.js';

/** Genuine cinema / showtime inventory adapter (e.g. BookMyShow partner API). */
export class MovieProvider extends BaseProvider {
  constructor() {
    super({ category: 'movie', displayName: 'Movie Provider', configKey: 'MOVIE_PROVIDER' });
  }

  normalize(payload) {
    const rows = Array.isArray(payload) ? payload : payload.data || payload.movies || [];
    return rows.map((row) => ({
      id: String(row.id),
      title: row.title || '',
      tagline: row.tagline || '',
      description: row.description || '',
      poster: row.poster || '',
      backdrop: row.backdrop || '',
      genre: row.genre || [],
      language: row.language || [],
      rating: Number(row.rating ?? 0),
      duration: row.duration || '',
      releaseDate: row.releaseDate || '',
      certificate: row.certificate || '',
      director: row.director || '',
      cast: row.cast || [],
      trending: Boolean(row.trending),
      priceFrom: Number(row.priceFrom ?? 0),
      showtimes: row.showtimes || [],
      inventorySource: 'provider',
    }));
  }

  async search({ city, date, query } = {}) {
    if (!this.isConfigured()) return super.search();
    return this.request('movies/search', { city, date, query });
  }
}
