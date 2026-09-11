import type { Metadata } from "next";
import { LegalDocumentLayout, LegalSection } from "@/components/legal/LegalDocumentLayout";
import { LEGAL } from "@/lib/legal-meta";

export const metadata: Metadata = {
  title: `Acceptable Use — ${LEGAL.productName}`,
  description: `Acceptable use rules for ${LEGAL.productName} users and institute customers.`,
};

export default function AcceptableUsePage() {
  return (
    <LegalDocumentLayout
      title="Acceptable Use Policy"
      summary={`This policy sets out permitted and prohibited uses of ${LEGAL.productName} for all users, including institute staff, teachers, students, and parents.`}
    >
      <LegalSection title="1. Purpose">
        <p>
          {LEGAL.productName} is provided for lawful institute operations, education administration, and
          communication between institutes and their learning community. This policy protects users, institutes,
          and platform integrity.
        </p>
      </LegalSection>

      <LegalSection title="2. Permitted use">
        <p>You may use {LEGAL.productName} to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>manage courses, batches, attendance, fees, materials, notices, assignments, and results;</li>
          <li>communicate institute information to authorized students and parents;</li>
          <li>access your own role-specific portal data;</li>
          <li>export or review records as permitted by your institute.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Prohibited use">
        <p>You must not:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>access another tenant&apos;s data or attempt to bypass tenant isolation;</li>
          <li>share passwords, tokens, or admin credentials with unauthorized persons;</li>
          <li>upload malware, spam, or content that is illegal, harassing, defamatory, or obscene;</li>
          <li>impersonate another person or misrepresent your affiliation with an institute;</li>
          <li>scrape, probe, or overload the service without written permission;</li>
          <li>reverse engineer, decompile, or copy the platform except as allowed by law;</li>
          <li>use the service to send unsolicited marketing outside institute-related communications;</li>
          <li>process personal data without a lawful basis or required consent.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Student and parent data">
        <p>
          Institutes must upload only data necessary for institute operations. Do not store unrelated sensitive
          personal information in free-text fields. Parent contact details should be used only for institute
          communications permitted by law and institute policy.
        </p>
      </LegalSection>

      <LegalSection title="5. Content responsibility">
        <p>
          Institutes and users are responsible for content they upload, including study material, notices, and
          marks. We may remove content or suspend access if we reasonably believe it violates this policy or
          applicable law.
        </p>
      </LegalSection>

      <LegalSection title="6. Security reporting">
        <p>
          Report suspected security issues or abuse to{" "}
          <a href={`mailto:${LEGAL.supportEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.supportEmail}
          </a>
          . Do not publicly disclose vulnerabilities before we have had a reasonable opportunity to investigate.
        </p>
      </LegalSection>

      <LegalSection title="7. Enforcement">
        <p>
          Violations may result in warning, suspension, termination, or legal action. We may cooperate with law
          enforcement where required.
        </p>
      </LegalSection>

      <LegalSection title="8. Related documents">
        <p>
          This policy supplements our{" "}
          <a href="/terms" className="font-medium text-primary hover:underline">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="/privacy" className="font-medium text-primary hover:underline">
            Privacy Policy
          </a>
          .
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
