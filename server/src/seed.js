import 'dotenv/config';
import { connectDatabase } from './config/db.js';
import { createMongoStore } from './store/mongoStore.js';
import { User } from './models/User.js';
import { Booking } from './models/Booking.js';
import { Listing } from './models/Listing.js';

async function main() {
  if (!process.env.MONGO_URI) {
    console.error('Set MONGO_URI in server/.env before running the MongoDB seed.');
    process.exit(1);
  }
  await connectDatabase(process.env.MONGO_URI);

  if (process.argv.includes('--reset')) {
    await Promise.all([User.deleteMany({}), Booking.deleteMany({}), Listing.deleteMany({})]);
    console.log('Cleared existing TicketNova accounts, bookings and catalog overrides.');
  }

  await createMongoStore();
  const [users, bookings, listings] = await Promise.all([
    User.countDocuments(),
    Booking.countDocuments(),
    Listing.countDocuments(),
  ]);
  console.log(`Seed complete: ${users} users, ${bookings} bookings, ${listings} catalog listings.`);
  console.log('Create an administrator with: npm --prefix server run create-admin');
  console.log('Users sign up in the app with email + registered mobile number and verify via real SMS OTP.');
  await import('mongoose').then((m) => m.default.disconnect());
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
