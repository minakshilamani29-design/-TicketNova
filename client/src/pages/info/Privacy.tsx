import { Link } from 'react-router-dom';
import { InfoPage, InfoSection } from './InfoPage';

export function Privacy() {
  return (
    <InfoPage
      eyebrow="Legal · Draft"
      title="Privacy Policy"
      subtitle="How TicketNova handles information in this preview experience."
      image="https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1600&q=80"
      tone="blue"
      draft
    >
      <InfoSection title="1. Scope">
        <p>
          This draft explains the data practices intended for TicketNova. It is marked DRAFT pending legal review and does not
          constitute a binding privacy notice. Account data and bookings are stored in MongoDB via the Express API; browser
          storage holds only your sign-in token, theme preference and offline preview data.
        </p>
      </InfoSection>
      <InfoSection title="2. Information you provide">
        <p>Account details (name, email, phone, city), passenger or attendee names entered during checkout, support messages and saved favourites.</p>
      </InfoSection>
      <InfoSection title="3. How it is used">
        <p>To authenticate your account via SMS OTP to your registered mobile number, display bookings, favourites and recently viewed listings, and store support tickets. No real payments are processed and no data is sold.</p>
      </InfoSection>
      <InfoSection title="4. Cookies &amp; local storage">
        <p>We use browser storage for your sign-in token, theme preference, booking draft and offline preview state. You can clear it at any time through your browser settings or by signing out.</p>
      </InfoSection>
      <InfoSection title="5. Security &amp; future production deployment">
        <p>Production deployments should configure HTTPS, a strong JWT_SECRET, MongoDB persistence, rate limiting, Twilio SMS credentials, and provider-specific data processing agreements before collecting real customer information.</p>
      </InfoSection>
      <InfoSection title="6. Contact">
        <p>Questions about privacy? <Link to="/contact" className="font-semibold text-violet-600 underline dark:text-violet-300">Contact us</Link>.</p>
      </InfoSection>
    </InfoPage>
  );
}
