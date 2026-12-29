import { FlightProvider } from './flightProvider.js';
import { TrainProvider } from './trainProvider.js';
import { BusProvider } from './busProvider.js';
import { MovieProvider } from './movieProvider.js';
import { EventProvider } from './eventProvider.js';

export const providers = Object.freeze({
  flight: new FlightProvider(),
  train: new TrainProvider(),
  bus: new BusProvider(),
  movie: new MovieProvider(),
  event: new EventProvider(),
});

export const providerStatus = () => ({
  inventoryMode: 'preview',
  previewNotice: 'Catalog listings, fares and seat availability are simulated previews, not genuine provider availability.',
  liveAvailabilityEnabled: Object.values(providers).some((p) => p.isConfigured()),
  providers: Object.fromEntries(Object.entries(providers).map(([key, p]) => [key, p.health()])),
});

export const getProvider = (category) => providers[category] || null;
