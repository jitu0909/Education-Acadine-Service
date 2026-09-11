import type { Metadata } from "next";
import { LegalDocumentLayout, LegalSection } from "@/components/legal/LegalDocumentLayout";
import { LEGAL } from "@/lib/legal-meta";

export const metadata: Metadata = {
  title: `Refund & Cancellation — ${LEGAL.productName}`,
  description: `Refund and cancellation terms for ${LEGAL.productName} subscriptions.`,
};

export default function RefundPolicyPage() {
  return (
    <LegalDocumentLayout
      title="Refund & Cancellation Policy"
      summary={`This policy describes how subscription cancellations and refunds work for institute customers of ${LEGAL.productName}.`}
    >
      <LegalSection title="1. Who this applies to">
        <p>
          This policy applies to coaching institutes, academies, and other business customers that subscribe to
          paid {LEGAL.productName} plans. It does not govern fee payments between institutes and their students;
          those remain the institute&apos;s responsibility.
        </p>
      </LegalSection>

      <LegalSection title="2. Free trials">
        <p>
          If we offer a free trial, you may evaluate {LEGAL.productName} without payment for the stated trial
          period. At the end of the trial, continued use requires selecting a paid plan unless otherwise agreed in
          writing.
        </p>
      </LegalSection>

      <LegalSection title="3. Subscription billing">
        <p>
          Paid subscriptions are billed in advance for the selected billing cycle (for example monthly or
          annually). Prices, taxes, and plan limits are shown at purchase or in your order confirmation.
        </p>
      </LegalSection>

      <LegalSection title="4. Cancellation">
        <p>
          You may cancel renewal by contacting{" "}
          <a href={`mailto:${LEGAL.supportEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.supportEmail}
          </a>{" "}
          or through your account settings when self-service cancellation is available. Cancellation stops future
          renewals; access generally continues until the end of the current paid period unless immediate
          termination is requested for security or legal reasons.
        </p>
      </LegalSection>

      <LegalSection title="5. Refunds">
        <p>
          Unless required by applicable law or explicitly stated in a written offer:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>fees already paid for the current billing period are non-refundable;</li>
          <li>partial-month or partial-year refunds are not provided for unused time after cancellation;</li>
          <li>
            if we terminate service without cause during a prepaid period, we will provide a pro-rata refund for
            the unused portion;
          </li>
          <li>
            duplicate charges or proven billing errors will be corrected or refunded within a reasonable time.</li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Chargebacks">
        <p>
          If you dispute a charge, please contact us first so we can investigate. Unresolved chargebacks may
          result in suspension of service pending resolution.
        </p>
      </LegalSection>

      <LegalSection title="7. Data after cancellation">
        <p>
          After cancellation, institute data may remain available for export for a limited period before deletion
          in accordance with our Privacy Policy and Terms of Service.
        </p>
      </LegalSection>

      <LegalSection title="8. Contact">
        <p>
          Billing questions:{" "}
          <a href={`mailto:${LEGAL.supportEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.supportEmail}
          </a>
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
