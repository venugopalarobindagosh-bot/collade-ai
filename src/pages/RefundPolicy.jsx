export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-white text-gray-800 px-6 py-16 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Refund &amp; Cancellation Policy</h1>
      <p className="text-sm text-gray-500 mb-8">Effective Date: October 8, 2026</p>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">1. Digital Credits</h2>
        <p>
          Collade AI sells digital credits for AI-powered career guidance tools.
          Credits are delivered instantly to your account upon successful payment.
          Each credit can be used for one career search or AI action.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">2. No Refunds</h2>
        <p>
          All purchases are final. Digital credits are <strong>non-refundable</strong>,
          whether used or unused. Once credits are added to your account, they cannot
          be exchanged for cash or refunded.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">3. Why No Refunds?</h2>
        <ul className="list-disc ml-6 space-y-1">
          <li>Credits are digital goods delivered instantly upon payment</li>
          <li>New users receive 5 free credits to test the platform before paying</li>
          <li>We recommend trying the free credits and reviewing our pricing before purchasing</li>
        </ul>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">4. Failed Transactions</h2>
        <p>
          If your payment was deducted but credits were not added to your account
          within 24 hours, contact us at{" "}
          <a href="mailto:arobindan@gmail.com" className="text-blue-600 underline">
            arobindan@gmail.com
          </a>{" "}
          with your Razorpay payment ID. We will either add the credits or issue a
          full refund for the failed transaction.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">5. Cancellation</h2>
        <p>
          Collade AI does not offer subscriptions or auto-renewal. All purchases are
          one-time. There is nothing to cancel — you simply choose whether to buy more
          credits when you need them.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">6. Chargebacks</h2>
        <p>
          Initiating a chargeback without contacting us first may result in account
          suspension and permanent loss of credits. We resolve all legitimate issues
          quickly — please reach out to us first.
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">7. Contact</h2>
        <p>
          For any questions about this policy, contact us at:{" "}
          <a href="mailto:arobindan@gmail.com" className="text-blue-600 underline">
            arobindan@gmail.com
          </a>
        </p>
      </section>
    </div>
  );
}