import { Link } from 'react-router-dom';
import { InfoPage, InfoSection } from './InfoPage';

export function CancellationRefund() {
  return (
    <InfoPage
      eyebrow="Legal · Draft"
      title="Cancellation and Refund Policy"
      subtitle="How unpaid drafts work now, and the intended live refund framework."
      image="https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1600&q=80"
      tone="cyan"
      draft
    >
      <InfoSection title="1. Important notice while payments are disabled">
        <p>
          Payment gateway integration coming soon. No real money is collected by TicketNova and no confirmed ticket is issued.
          You can save or remove an <strong>unpaid booking draft</strong> from <Link to="/my-bookings?tab=draft" className="font-semibold text-violet-600 underline dark:text-violet-300">My Bookings → Unpaid drafts</Link>.
          Because no payment is taken, there is nothing to refund.
        </p>
      </InfoSection>
      <InfoSection title="2. Intended production framework (draft)">
        <p>Before live transactions are enabled, this policy must be reviewed by qualified legal counsel and aligned with each authorised provider's rules. The intended structure is:</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>Cancellations requested before the provider's cut-off window may be eligible for a refund minus applicable fees.</li>
          <li>Refunds, once approved, would be returned to the original payment method within the timeframe stated at checkout.</li>
          <li>Non-refundable fares, event tiers and convenience fees would be disclosed clearly before payment.</li>
          <li>Provider-initiated cancellations would follow the provider's published refund and rebooking policy.</li>
        </ul>
      </InfoSection>
      <InfoSection title="3. How to request a cancellation">
        <p>Open <Link to="/dashboard?tab=bookings" className="font-semibold text-violet-600 underline dark:text-violet-300">My Bookings</Link> or <Link to="/dashboard?tab=refunds" className="font-semibold text-violet-600 underline dark:text-violet-300">Cancellation &amp; refunds</Link>, select the booking and choose Cancel. For questions, <Link to="/contact" className="font-semibold text-violet-600 underline dark:text-violet-300">contact support</Link>.</p>
      </InfoSection>
    </InfoPage>
  );
}
