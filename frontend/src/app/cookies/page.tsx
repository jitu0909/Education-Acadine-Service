import type { Metadata } from "next";
import { LegalDocumentLayout, LegalSection } from "@/components/legal/LegalDocumentLayout";
import { LEGAL } from "@/lib/legal-meta";

export const metadata: Metadata = {
  title: `Cookie Policy — ${LEGAL.productName}`,
  description: `How ${LEGAL.productName} uses cookies and similar technologies.`,
};

export default function CookiePolicyPage() {
  return (
    <LegalDocumentLayout
      title="Cookie Policy"
      summary={`This Cookie Policy explains how ${LEGAL.productName} uses cookies, local storage, and similar technologies when you visit our website or use our portals.`}
    >
      <LegalSection title="1. What are cookies?">
        <p>
          Cookies are small text files stored on your device. Local storage and session storage are similar
          browser technologies used to remember settings or keep you signed in. We use these technologies to make
          {LEGAL.productName} work securely and reliably.
        </p>
      </LegalSection>

      <LegalSection title="2. How we use them">
        <p>We use the following categories:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Strictly necessary:</strong> authentication tokens, session state, security preferences, and
            load balancing required to operate login and tenant portals.
          </li>
          <li>
            <strong>Functional:</strong> remembered UI preferences and form state that improve usability.
          </li>
          <li>
            <strong>Analytics (if enabled):</strong> aggregated usage metrics to understand performance and
            improve the product. We do not use advertising cookies on institute portals.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Examples on EDVEXA">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>accessToken / refreshToken</strong> in browser local storage to keep you signed in to your
            portal;
          </li>
          <li>
            <strong>session cookies</strong> used by our hosting infrastructure for secure delivery of pages;
          </li>
          <li>
            <strong>theme or layout preferences</strong> where saved locally in your browser.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Third-party cookies">
        <p>
          Our hosting and infrastructure providers may set essential technical cookies. If we embed third-party
          content or analytics in future, this policy will be updated to list those providers.
        </p>
      </LegalSection>

      <LegalSection title="5. Your choices">
        <p>
          You can control cookies through your browser settings. Blocking strictly necessary cookies or clearing
          local storage may prevent you from signing in or using authenticated features.
        </p>
        <p>
          Logging out removes active session tokens from your browser for {LEGAL.productName}.
        </p>
      </LegalSection>

      <LegalSection title="6. Updates">
        <p>
          We may update this Cookie Policy when our technologies change. The effective date at the top of this page
          shows the latest version.
        </p>
      </LegalSection>

      <LegalSection title="7. Contact">
        <p>
          Questions about cookies or storage technologies:{" "}
          <a href={`mailto:${LEGAL.privacyEmail}`} className="font-medium text-primary hover:underline">
            {LEGAL.privacyEmail}
          </a>
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
