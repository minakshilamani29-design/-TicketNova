import { Link } from 'react-router-dom';
import { InfoPage, InfoSection } from './InfoPage';

export function Terms() {
  return (
    <InfoPage
      eyebrow="Legal · Draft"
      title="Terms and Conditions"
      subtitle="Draft terms for the TicketNova preview experience."
      image="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1600&q=80"
      tone="purple"
      draft
    >
      <InfoSection title="1. Preview-only platform">
        <p>
          TicketNova currently provides a simulated preview of ticket discovery and checkout. Catalog listings, fares, seat maps,
          showtimes and coupons are previews only. They are not offers to sell genuine tickets and do not create reservations
          with any provider.
        </p>
      </InfoSection>
      <InfoSection title="2. No real payment">
        <p>
          Payment gateway integration coming soon. Razorpay, PhonePe and all other gateways are disconnected. Checkout lets
          you choose a preferred payment method and save an unpaid booking draft; it never collects card numbers, CVV, UPI PINs
          or banking credentials, never charges you and never issues a confirmed ticket.
        </p>
      </InfoSection>
      <InfoSection title="3. Accounts">
        <p>You are responsible for the accuracy of information entered in your account (including your registered mobile number) and for keeping your credentials secure.</p>
      </InfoSection>
      <InfoSection title="4. Acceptable use">
        <p>Do not attempt to misuse APIs, bypass rate limits, scrape provider data or use the preview platform for commercial resale.</p>
      </InfoSection>
      <InfoSection title="5. Changes">
        <p>Features and draft policies may change as the platform moves toward production readiness with authorised providers.</p>
      </InfoSection>
      <InfoSection title="6. Contact">
        <p>Reach out through <Link to="/contact" className="font-semibold text-violet-600 underline dark:text-violet-300">Contact Us</Link>.</p>
      </InfoSection>
    </InfoPage>
  );
}
