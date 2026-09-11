import type { Metadata } from "next";
import { LegalDocumentLayout, LegalSection } from "@/components/legal/LegalDocumentLayout";
import { LEGAL } from "@/lib/legal-meta";

export const metadata: Metadata = {
  title: `Terms of Service — ${LEGAL.productName}`,
  description: `Terms and conditions for using the ${LEGAL.productName} platform.`,
};

export default function TermsPage() {
  return (
    <LegalDocumentLayout
      title="Terms of Service"
      summary={`These Terms govern access to and use of ${LEGAL.productName}. By creating an account, signing in, or using the platform, you agree to these Terms.`}
    >
      <LegalSection title="1. Agreement">
        <p>
          These Terms of Service (&quot;Terms&quot;) are a legal agreement between {LEGAL.operatorName}
          (&quot;Provider&quot;, &quot;we&quot;, &quot;us&quot;) and the entity or person using {LEGAL.productName}
          (&quot;Customer&quot;, &quot;you&quot;). If you use the platform on behalf of an institute, you represent
          that you have authority to bind that institute.
        </p>
      </LegalSection>

      <LegalSection title="2. The service">
        <p>
          {LEGAL.productName} is a cloud-based institute operating system that helps coaching centres and academies
          manage batches, attendance, fees, study material, notices, assignments, tests, and role-based portals
          for admins, teachers, students, and parents.
        </p>
        <p>
          We may update, improve, or modify features from time to time. We do not guarantee uninterrupted or
          error-free operation, but we aim to maintain reasonable availability for production use.
        </p>
      </LegalSection>

      <LegalSection title="3. Accounts and access">
        <p>
          You are responsible for maintaining the confidentiality of login credentials and for all activity under
          your account. You must provide accurate registration information and keep it updated.
        </p>
        <p>
          Each user must access only the portal appropriate to their assigned role. Sharing admin credentials with
          unauthorized persons is prohibited.
        </p>
      </LegalSection>

      <LegalSection title="4. Institute responsibilities">
        <p>Institute customers are responsible for:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>obtaining valid consent or other lawful basis for student and parent data they upload;</li>
          <li>accuracy of records entered into the platform;</li>
          <li>communications sent to students and parents through or based on platform data;</li>
          <li>compliance with applicable education, child protection, and local regulatory requirements;</li>
          <li>fee collection practices and receipts issued to students, except where we explicitly provide a payment gateway in future.</li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Acceptable use">
        <p>
          You must not misuse {LEGAL.productName}. Prohibited conduct includes unauthorized access, malware,
          scraping, reverse engineering, harassment, unlawful content, impersonation, or attempting to bypass
          tenant isolation or security controls. See our{" "}
          <a href="/acceptable-use" className="font-medium text-primary hover:underline">
            Acceptable Use Policy
          </a>{" "}
          for more detail.
        </p>
      </LegalSection>

      <LegalSection title="6. Subscription, fees, and trials">
        <p>
          Paid plans, trial periods, and billing cycles are described at signup or in your order form. Unless
          otherwise stated, subscriptions renew automatically until cancelled. Fee records inside the platform
          reflect institute fee tracking; online payment processing may be introduced separately in future releases.
        </p>
        <p>
          Refunds and cancellations are governed by our{" "}
          <a href="/refund" className="font-medium text-primary hover:underline">
            Refund &amp; Cancellation Policy
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="7. Customer data and privacy">
        <p>
          Our{" "}
          <a href="/privacy" className="font-medium text-primary hover:underline">
            Privacy Policy
          </a>{" "}
          explains how we handle personal data. You retain ownership of institute content and data you submit. You
          grant us a limited license to host, process, transmit, and display that data solely to provide and
          support the service.
        </p>
      </LegalSection>

      <LegalSection title="8. Confidentiality and security">
        <p>
          We treat Customer data as confidential and implement reasonable technical and organizational safeguards.
          You must notify us promptly at{" "}
          <a href={`mailto:${LEGAL.supportEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.supportEmail}
          </a>{" "}
          if you suspect unauthorized access to your account or tenant.
        </p>
      </LegalSection>

      <LegalSection title="9. Intellectual property">
        <p>
          {LEGAL.productName}, its software, branding, documentation, and underlying technology are owned by
          {LEGAL.operatorName} or its licensors. These Terms do not transfer any ownership rights to you except
          the limited right to use the service during an active subscription or authorized trial.
        </p>
      </LegalSection>

      <LegalSection title="10. Third-party services">
        <p>
          The platform may link to or integrate with third-party services such as hosting providers, email/SMS
          gateways, or file storage. We are not responsible for third-party terms or practices outside our
          reasonable control.
        </p>
      </LegalSection>

      <LegalSection title="11. Suspension and termination">
        <p>
          We may suspend or terminate access if you materially breach these Terms, fail to pay applicable fees,
          or if continued service poses a security or legal risk. You may terminate by ceasing use and requesting
          account closure through support.
        </p>
        <p>
          Upon termination, your right to access the service ends. We may delete tenant data after a reasonable
          retention period unless export or legal retention is required.
        </p>
      </LegalSection>

      <LegalSection title="12. Disclaimers">
        <p>
          The service is provided on an &quot;as is&quot; and &quot;as available&quot; basis to the maximum extent
          permitted by law. We disclaim warranties of merchantability, fitness for a particular purpose, and
          non-infringement. We do not guarantee academic outcomes, fee recovery, or regulatory approval of your
          institute operations.
        </p>
      </LegalSection>

      <LegalSection title="13. Limitation of liability">
        <p>
          To the maximum extent permitted by applicable law, {LEGAL.operatorName} will not be liable for indirect,
          incidental, special, consequential, or punitive damages, or for loss of profits, data, goodwill, or
          business interruption.
        </p>
        <p>
          Our total aggregate liability arising out of or relating to the service in any twelve-month period will
          not exceed the amount paid by you to us for the service in that period, or INR 10,000 if no fees were
          paid, whichever is higher unless mandatory law requires otherwise.
        </p>
      </LegalSection>

      <LegalSection title="14. Indemnity">
        <p>
          You agree to indemnify and hold harmless {LEGAL.operatorName} from claims arising out of your misuse of
          the service, your institute data, your fee practices, or your violation of applicable law or these
          Terms.
        </p>
      </LegalSection>

      <LegalSection title="15. Governing law and disputes">
        <p>
          These Terms are governed by the laws of the {LEGAL.governingLaw}. Courts at {LEGAL.jurisdiction} will
          have exclusive jurisdiction, subject to mandatory consumer or statutory rights that cannot be waived.
        </p>
        <p>
          Before filing a claim, the parties will attempt in good faith to resolve disputes through support
          escalation at{" "}
          <a href={`mailto:${LEGAL.legalEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.legalEmail}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="16. Changes">
        <p>
          We may revise these Terms by posting an updated version on {LEGAL.website}. Material changes will be
          indicated by updating the effective date. Continued use after the effective date constitutes acceptance.
        </p>
      </LegalSection>

      <LegalSection title="17. Contact">
        <p>
          {LEGAL.operatorName}
          <br />
          {LEGAL.registeredAddress}
          <br />
          Email:{" "}
          <a href={`mailto:${LEGAL.legalEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.legalEmail}
          </a>
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
