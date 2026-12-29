import { Link } from 'react-router-dom';
import { InfoPage, InfoSection } from './InfoPage';

export function About() {
  return (
    <InfoPage
      eyebrow="About TicketNova 2.0"
      title="One place for every journey and every night out"
      subtitle="TicketNova brings movies, flights, trains, buses and live events into a single, beautifully crafted booking experience — built for discovery, clarity and trust."
      image="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80"
      tone="blue"
    >
      <InfoSection title="What we are building">
        <p>
          TicketNova 2.0 is an all-in-one preview platform designed to make comparing and booking tickets effortless.
          Smart filters, interactive seat maps, saved favourites, recently viewed listings, a natural-language Smart Search
          Assistant and a unified dashboard work together so you spend less time hunting across tabs.
        </p>
      </InfoSection>
      <InfoSection title="Preview inventory &amp; transparency">
        <p>
          Everything currently shown in the catalogue — listings, fares, seat availability, coupons and payment simulations —
          is <strong>preview inventory</strong>. It is clearly labelled as simulated and does not reflect genuine availability with
          any airline, railway, bus operator, cinema or event organiser. Live payments are disabled until merchant approval.
        </p>
        <p className="mt-2">
          Provider adapters for genuine inventory are prepared server-side and activate only when authorised API credentials
          and endpoints are configured. We never silently substitute preview data for live availability.
        </p>
      </InfoSection>
      <InfoSection title="Built for every screen">
        <p>
          A midnight navy, violet and cyan design system with dark and light modes, responsive navigation, skeleton loaders,
          accessible error states and printable/downloadable ticket previews.
        </p>
      </InfoSection>
      <InfoSection title="Get involved">
        <p>
          Questions, feedback or partnership enquiries? <Link to="/contact" className="font-semibold text-violet-600 underline dark:text-violet-300">Contact us</Link>{' '}
          or explore the <Link to="/help" className="font-semibold text-violet-600 underline dark:text-violet-300">Help Centre</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
