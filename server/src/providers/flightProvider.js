import { BaseProvider } from './baseProvider.js';

/** Genuine flight GDS / aggregator adapter (e.g. Amadeus, Skyscanner, Duffel). */
export class FlightProvider extends BaseProvider {
  constructor() {
    super({ category: 'flight', displayName: 'Flight Provider', configKey: 'FLIGHT_PROVIDER' });
  }

  normalize(payload) {
    const rows = Array.isArray(payload) ? payload : payload.data || payload.flights || [];
    return rows.map((row) => ({
      id: String(row.id),
      airline: row.airline?.name || row.airline || 'Unknown airline',
      code: row.code || row.flightNumber || '',
      from: row.origin?.city || row.from || '',
      fromCode: row.origin?.iataCode || row.fromCode || '',
      to: row.destination?.city || row.to || '',
      toCode: row.destination?.iataCode || row.toCode || '',
      departTime: row.departure?.time || row.departTime || '',
      arriveTime: row.arrival?.time || row.arriveTime || '',
      duration: row.duration || '',
      stops: Number(row.stops ?? 0),
      price: Number(row.price?.total ?? row.price ?? 0),
      baggage: row.baggage || 'See fare rules',
      refundable: Boolean(row.refundable),
      rating: Number(row.rating ?? 0),
      cabinClasses: row.cabinClasses || [],
      inventorySource: 'provider',
    }));
  }

  async search({ from, to, date, passengers = 1, cabin } = {}) {
    if (!this.isConfigured()) return super.search();
    return this.request('flights/search', { origin: from, destination: to, date, passengers, cabin });
  }
}
