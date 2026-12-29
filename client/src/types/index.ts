export type Category = 'movie' | 'flight' | 'train' | 'bus' | 'event';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  phoneVerified?: boolean;
  city?: string;
  avatar?: string;
  createdAt?: string;
}

export interface Showtime {
  id: string;
  theatre: string;
  city: string;
  format: string;
  time: string;
  price: number;
  screen: string;
  bookedSeats: string[];
}

export interface Movie {
  id: string;
  title: string;
  tagline: string;
  description: string;
  poster: string;
  backdrop: string;
  genre: string[];
  language: string[];
  rating: number;
  duration: string;
  releaseDate: string;
  certificate: string;
  director: string;
  cast: string[];
  trending: boolean;
  priceFrom: number;
  trailerUrl?: string;
  showtimes: Showtime[];
}

export interface CabinClass {
  type: string;
  price: number;
  seatsLeft: number;
}

export interface Flight {
  id: string;
  airline: string;
  code: string;
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  stops: number;
  price: number;
  baggage: string;
  refundable: boolean;
  rating: number;
  cabinClasses: CabinClass[];
}

export interface TrainClass {
  type: string;
  price: number;
  available: number;
  status: string;
}

export interface Train {
  id: string;
  name: string;
  number: string;
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  runningDays: string;
  rating: number;
  classes: TrainClass[];
}

export interface Point {
  name: string;
  time: string;
}

export interface Bus {
  id: string;
  operator: string;
  busType: string;
  from: string;
  to: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  price: number;
  rating: number;
  seatsTotal: number;
  bookedSeats: string[];
  amenities: string[];
  boardingPoints: Point[];
  droppingPoints: Point[];
}

export interface TicketTier {
  id: string;
  name: string;
  price: number;
  available: number;
  perks: string[];
}

export interface EventItem {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  image: string;
  description: string;
  organizer: string;
  rating: number;
  tags: string[];
  ticketTiers: TicketTier[];
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  value: number;
  minAmount: number;
  maxDiscount?: number;
  active: boolean;
}

export interface Passenger {
  name: string;
  email?: string;
  phone?: string;
  age?: string;
  gender?: string;
}

export interface Booking {
  id: string;
  reference: string;
  userId: string;
  userEmail?: string;
  category: Category;
  itemId: string;
  itemTitle: string;
  subtitle: string;
  image: string;
  date: string;
  time: string;
  routeOrVenue: string;
  seats: string[];
  tierBreakdown?: { name: string; quantity: number; price: number }[];
  passengerCount: number;
  passengers: Passenger[];
  unitPrice: number;
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  status: 'draft' | 'confirmed' | 'cancelled';
  paymentStatus?: 'unpaid' | 'paid';
  paymentMethod: string;
  selectedPaymentOption?: string;
  inventorySource?: 'preview';
  confirmationType?: 'unpaid_draft' | 'preview' | 'provider_confirmed';
  meta?: Record<string, string>;
  createdAt: string;
}

export interface BookingDraft {
  category: Category;
  itemId: string;
  itemTitle: string;
  subtitle: string;
  image: string;
  date: string;
  time: string;
  routeOrVenue: string;
  seats: string[];
  tierBreakdown?: { name: string; quantity: number; price: number }[];
  passengerCount: number;
  unitPrice: number;
  subtotal: number;
  meta?: Record<string, string>;
}

export interface Catalog {
  movies: Movie[];
  flights: Flight[];
  trains: Train[];
  buses: Bus[];
  events: EventItem[];
  coupons: Coupon[];
  destinations: {
    id: string;
    name: string;
    country: string;
    image: string;
    fromPrice: number;
    tag: string;
    flights: number;
  }[];
  offers: {
    id: string;
    title: string;
    subtitle: string;
    code: string;
    badge: string;
    gradient: string;
  }[];
  reviews: { id: string; name: string; role: string; rating: number; quote: string }[];
  faqs: { q: string; a: string }[];
}

export interface ApiResponse<T> {
  data: T;
  demo?: boolean;
}

export interface Favourite {
  id?: string;
  category: Category;
  itemId: string;
  title: string;
  subtitle: string;
  image: string;
  meta?: Record<string, string>;
  createdAt?: string;
}

export interface RecentViewItem {
  category: Category;
  itemId: string;
  title: string;
  subtitle: string;
  image: string;
  viewedAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'booking' | 'system' | 'policy' | 'support';
  to: string;
  read: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: 'booking' | 'payment' | 'refund' | 'technical' | 'other';
  message: string;
  bookingReference?: string;
  status: 'open' | 'in_review' | 'resolved';
  createdAt: string;
}

export interface AssistantResult {
  category: Category;
  id: string;
  title: string;
  subtitle: string;
  price: number;
  badge: string;
  to: string;
}

export interface AssistantAnswer {
  intent: string;
  reply: string;
  results: AssistantResult[];
  suggestions: { label: string; to: string }[];
  notice: string;
}

export interface PaymentConfig {
  mode: 'disabled' | 'test' | 'live';
  gatewayEnabled: boolean;
  gatewayConnected: boolean;
  livePaymentsEnabled: boolean;
  razorpayTestAvailable: boolean;
  razorpayKeyId: string | null;
  checkoutScriptUrl: string | null;
  currency: string;
  inventoryMode: 'preview';
  previewOnly: boolean;
  notice: string;
  livePaymentsNotice?: string;
  demoCheckoutEnabled?: boolean;
  checkoutMethods?: unknown[];
  detail: string;
}

export interface ProviderStatus {
  inventoryMode: 'preview';
  previewNotice: string;
  liveAvailabilityEnabled: boolean;
  providers: Record<string, {
    category: string;
    name: string;
    configured: boolean;
    status: string;
    inventorySource: string;
    docs: string;
  }>;
}
