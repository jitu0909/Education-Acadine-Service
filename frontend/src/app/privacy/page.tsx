import type { Metadata } from "next";
import { LegalDocumentLayout, LegalSection } from "@/components/legal/LegalDocumentLayout";
import { LEGAL } from "@/lib/legal-meta";

export const metadata: Metadata = {
  title: `Privacy Policy — ${LEGAL.productName}`,
  description: `How ${LEGAL.productName} collects, uses, and protects personal data.`,
};

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      title="Privacy Policy"
      summary={`This Privacy Policy explains how ${LEGAL.operatorName} ("we", "us") processes personal data when you use ${LEGAL.productName}, our institute management platform.`}
    >
      <LegalSection title="1. Who we are">
        <p>
          {LEGAL.operatorDescription} For privacy-related requests, contact us at{" "}
          <a href={`mailto:${LEGAL.privacyEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.privacyEmail}
          </a>
          .
        </p>
        <p>
          {LEGAL.productName} is used by coaching institutes, academies, teachers, students, and parents.
          Institutes are generally responsible for the student and parent data they upload. We provide the
          software platform and process that data on their instructions.
        </p>
      </LegalSection>

      <LegalSection title="2. Scope and roles">
        <p>
          <strong>Institute customers:</strong> When an institute subscribes to {LEGAL.productName}, we process
          institute admin and billing contact details as a data controller for account and service operations.
        </p>
        <p>
          <strong>Institute end users:</strong> For student, parent, and teacher profiles created by an institute,
          the institute is typically the data controller and {LEGAL.operatorName} acts as a data processor,
          handling data only to deliver the service.
        </p>
        <p>
          This policy applies to visitors of {LEGAL.website}, authenticated portal users, and individuals whose
          data is stored in an institute tenant on {LEGAL.productName}.
        </p>
      </LegalSection>

      <LegalSection title="3. Information we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Account data:</strong> name, email, mobile number, role, login credentials (stored in hashed
            form), institute/tenant association.
          </li>
          <li>
            <strong>Institute operational data:</strong> courses, batches, attendance, fees, notices, study
            materials, assignments, test results, and parent contact details uploaded by institutes.
          </li>
          <li>
            <strong>Technical data:</strong> IP address, browser type, device information, access timestamps, and
            security logs.
          </li>
          <li>
            <strong>Support communications:</strong> messages you send to our support team.
          </li>
        </ul>
        <p>
          We do not intentionally collect sensitive categories such as biometric data, health records, or financial
          account numbers through {LEGAL.productName} unless an institute explicitly uploads such information in
          free-text fields. Institutes should avoid uploading unnecessary sensitive data.
        </p>
      </LegalSection>

      <LegalSection title="4. How we use information">
        <p>We use personal data to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>provide, secure, and maintain the {LEGAL.productName} platform;</li>
          <li>authenticate users and enforce role-based access;</li>
          <li>send service notifications such as password reset messages;</li>
          <li>generate attendance, fee, and academic reports requested by institutes;</li>
          <li>respond to support requests and improve product reliability;</li>
          <li>comply with applicable law and prevent fraud or misuse.</li>
        </ul>
        <p>
          We do not sell personal data. We do not use student academic records for unrelated advertising.
        </p>
      </LegalSection>

      <LegalSection title="5. Legal basis (India)">
        <p>
          We process personal data under applicable Indian law, including the Digital Personal Data Protection
          Act, 2023 (DPDP Act) and the Information Technology Act, 2000, based on one or more of the following:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>performance of a contract with the institute or user;</li>
          <li>legitimate uses permitted under applicable law, including service delivery and security;</li>
          <li>consent where required, such as optional communications;</li>
          <li>compliance with legal obligations.</li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Data sharing">
        <p>We may share data only with:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Infrastructure providers</strong> that host our application and database (for example cloud
            hosting and database services), under contractual confidentiality and security obligations;
          </li>
          <li>
            <strong>Institute administrators and authorized staff</strong> within the same tenant, according to
            role permissions;
          </li>
          <li>
            <strong>Law enforcement or regulators</strong> when required by valid legal process;</li>
          <li>
            <strong>Professional advisers</strong> where necessary to protect our legal rights.</li>
        </ul>
        <p>Each institute tenant is logically isolated. We do not share one institute&apos;s data with another.</p>
      </LegalSection>

      <LegalSection title="7. International transfers">
        <p>
          Our service providers may process data in India or other countries. Where data is transferred outside
          India, we take reasonable steps to ensure appropriate safeguards consistent with applicable law.
        </p>
      </LegalSection>

      <LegalSection title="8. Retention">
        <p>
          We retain account and institute data for as long as the subscription or account remains active and as
          needed to provide the service. After termination, we may retain limited records for backup, billing,
          dispute resolution, and legal compliance, then delete or anonymize data within a reasonable period unless
          law requires longer retention.
        </p>
        <p>
          Institutes may request export or deletion of tenant data subject to our Terms and technical processes.
        </p>
      </LegalSection>

      <LegalSection title="9. Security">
        <p>
          We use industry-standard measures including encrypted transport (HTTPS), password hashing, tenant
          isolation, role-based access control, and monitored infrastructure. No method of transmission or storage
          is completely secure; institutes should also use strong passwords and limit admin access.
        </p>
      </LegalSection>

      <LegalSection title="10. Children and students">
        <p>
          {LEGAL.productName} may process data relating to minors when an institute enrolls students. Institutes
          are responsible for obtaining any required consent from parents or guardians and for using the platform
          lawfully. We process student data only to provide institute services.
        </p>
      </LegalSection>

      <LegalSection title="11. Your rights">
        <p>
          Depending on your role and applicable law, you may have rights to access, correction, erasure, grievance
          redressal, and nomination of a representative. Requests relating to institute-held data should usually be
          directed first to your institute administrator. You may also contact us at{" "}
          <a href={`mailto:${LEGAL.privacyEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.privacyEmail}
          </a>
          .
        </p>
        <p>
          If you are not satisfied with our response, you may escalate in accordance with applicable Indian data
          protection rules when they become fully enforceable.
        </p>
      </LegalSection>

      <LegalSection title="12. Cookies and similar technologies">
        <p>
          We use essential cookies and browser storage for login sessions and security. See our{" "}
          <a href="/cookies" className="font-medium text-primary hover:underline">
            Cookie Policy
          </a>{" "}
          for details.
        </p>
      </LegalSection>

      <LegalSection title="13. Changes to this policy">
        <p>
          We may update this Privacy Policy from time to time. Material changes will be posted on this page with
          an updated effective date. Continued use of {LEGAL.productName} after changes take effect constitutes
          notice of the updated policy.
        </p>
      </LegalSection>

      <LegalSection title="14. Contact">
        <p>
          {LEGAL.operatorName}
          <br />
          {LEGAL.registeredAddress}
          <br />
          Email:{" "}
          <a href={`mailto:${LEGAL.privacyEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.privacyEmail}
          </a>
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
