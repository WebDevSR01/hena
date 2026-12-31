import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of service"
      lede="The agreement between the marketplace, the people who buy on it and the people who sell on it."
      sections={[
        { id: "who", heading: "Who we are", needs: "Operating company, registered address and what this service is." },
        { id: "accounts", heading: "Your account", needs: "Eligibility, one account per person, keeping details accurate, suspension and closure." },
        { id: "buying", heading: "Buying", needs: "When a contract is formed, payment, the buyer fee, and who the contract is with — the seller or the platform." },
        { id: "selling", heading: "Selling", needs: "Seller obligations, accurate listings, dispatch times, commission, and when payouts are released." },
        { id: "delivery", heading: "Delivery and collection", needs: "Who carries the risk in transit, delivery charges, and the rules for collection in person." },
        { id: "returns", heading: "Cancellations, returns and refunds", needs: "The statutory withdrawal period, the return window, who pays return postage, and how refunds are issued." },
        { id: "prohibited", heading: "What may not be sold or done", needs: "Prohibited items and conduct, and what happens when a rule is broken." },
        { id: "content", heading: "Reviews and content you post", needs: "Rules for reviews and photographs, and the licence you grant by posting them." },
        { id: "liability", heading: "Liability", needs: "What the platform is and is not responsible for, within the limits German law allows." },
        { id: "disputes", heading: "Disputes", needs: "How a dispute is raised and decided, and the online dispute resolution route." },
        { id: "changes", heading: "Changes to these terms", needs: "How notice is given and what happens if you do not accept a change." },
        { id: "law", heading: "Governing law", needs: "Governing law and the competent court." },
      ]}
    />
  );
}
