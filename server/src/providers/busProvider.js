import { BaseProvider } from './baseProvider.js';

/** Genuine bus operator / aggregator adapter (e.g. RedBus partner API). */
export class BusProvider extends BaseProvider {
  constructor() {
    super({ category: 'bus', displayName: 'Bus Provider', configKey: 'BUS_PROVIDER' });
  }

  normalize(payload) {
    const rows = Array.isArray(payload) ? payload : payload.data || payload.buses || [];
    return rows.map((row) => ({
      id: String(row.id),
      operator: row.operator?.name || row.operator || '',
      busType: row.busType || '',
      from: row.from || '',
      to: row.to || '',
      departTime: row.departTime || '',
      arriveTime: row.arriveTime || '',
      duration: row.duration || '',
      price: Number(row.price ?? 0),
      rating: Number(row.rating ?? 0),
      seatsTotal: Number(row.seatsTotal ?? 0),
      bookedSeats: row.bookedSeats || [],
      amenities: row.amenities || [],
      boardingPoints: row.boardingPoints || [],
      droppingPoints: row.droppingPoints || [],
      inventorySource: 'provider',
    }));
  }

  async search({ from, to, date, busType } = {}) {
    if (!this.isConfigured()) return super.search();
    return this.request('buses/search', { from, to, date, busType });
  }
}
