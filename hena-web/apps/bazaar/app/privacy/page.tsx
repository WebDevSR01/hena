import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy notice" };

export default function PrivacyNoticePage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy notice"
      lede="What personal data is held, why it is held, and the rights you have over it."
      sections={[
        { id: "controller", heading: "Who is responsible", needs: "The controller's name and address, and the data protection contact." },
        { id: "collected", heading: "What is collected", needs: "Account details, orders and payments, messages, delivery addresses, and what is recorded automatically." },
        { id: "why", heading: "Why, and on what legal basis", needs: "Each purpose matched to its basis under Article 6 — contract, legal obligation, consent or legitimate interest." },
        { id: "shared", heading: "Who it is shared with", needs: "Payment provider, email provider, hosting and delivery, with a data-processing agreement in each case." },
        { id: "transfers", heading: "Transfers outside the EU", needs: "Whether any processor holds data outside the EU, and the safeguard relied on." },
        { id: "kept", heading: "How long it is kept", needs: "A period for each category. Order and payment records are kept as tax law requires, with personal fields anonymised." },
        { id: "rights", heading: "Your rights", needs: "Access, correction, deletion, export, objection and restriction, how to use each, and the right to complain to a supervisory authority." },
        { id: "cookies", heading: "Cookies", needs: "Which cookies are essential, which need consent, and how consent is withdrawn." },
        { id: "suggestions", heading: "Personalised suggestions", needs: "What history is used for suggestions, how to switch it off and how to clear it." },
      ]}
    />
  );
}
