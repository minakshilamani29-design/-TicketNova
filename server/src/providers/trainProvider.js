import { BaseProvider } from './baseProvider.js';

/** Genuine rail inventory adapter (e.g. IRCTC authorized partner / national rail API). */
export class TrainProvider extends BaseProvider {
  constructor() {
    super({ category: 'train', displayName: 'Train Provider', configKey: 'TRAIN_PROVIDER' });
  }

  normalize(payload) {
    const rows = Array.isArray(payload) ? payload : payload.data || payload.trains || [];
    return rows.map((row) => ({
      id: String(row.id),
      name: row.name || row.trainName || '',
      number: row.number || row.trainNumber || '',
      from: row.from || row.origin?.name || '',
      fromCode: row.fromCode || row.origin?.code || '',
      to: row.to || row.destination?.name || '',
      toCode: row.toCode || row.destination?.code || '',
      departTime: row.departTime || '',
      arriveTime: row.arriveTime || '',
      duration: row.duration || '',
      runningDays: row.runningDays || '',
      rating: Number(row.rating ?? 0),
      classes: row.classes || [],
      inventorySource: 'provider',
    }));
  }

  async search({ from, to, date, travelClass } = {}) {
    if (!this.isConfigured()) return super.search();
    return this.request('trains/search', { from, to, date, travelClass });
  }
}
