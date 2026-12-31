import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Imprint" };

/**
 * The Impressum. German law requires it on a commercial site and requires it
 * to be reachable in one or two clicks from anywhere, which is why it sits in
 * the footer of every page.
 */
export default function ImprintPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Imprint"
      lede="The provider details German law requires a commercial site to publish."
      sections={[
        { id: "provider", heading: "Provider", needs: "Legal name of the operating company and its registered address." },
        { id: "contact", heading: "Contact", needs: "Email address and telephone number." },
        { id: "register", heading: "Register entry", needs: "Commercial register, court and registration number." },
        { id: "vat", heading: "VAT identification number", needs: "The number issued under §27a of the German VAT Act." },
        { id: "responsible", heading: "Responsible for content", needs: "Name and address of the person responsible for editorial content." },
        { id: "dispute", heading: "Dispute resolution", needs: "The EU online dispute resolution link, and whether the operator takes part in consumer arbitration." },
      ]}
    />
  );
}
