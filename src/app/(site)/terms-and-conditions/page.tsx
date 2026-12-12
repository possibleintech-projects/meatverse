import Link from "next/link";
import { Mail, Phone, ArrowUpRight } from "lucide-react";
import { LegalPage, type LegalSection } from "@/components/shared/LegalPage";
import { CONTACT, SITE } from "@/constants/site";
import { PAGE_SEO } from "@/constants/seo";
import { pageMetadata } from "@/lib/seo/page-metadata";

export const metadata = pageMetadata(PAGE_SEO.termsAndConditions);

const sections: readonly LegalSection[] = [
  {
    title: "Introduction",
    body: (
      <p>
        These Terms & Conditions apply to your use of the {SITE.name} website.
        The website provides information about our food menu, location, and ways
        to contact us. In these terms, “Meatverse”, “we”, and “us” refer to the
        Meatverse business represented by this website.
      </p>
    ),
  },
  {
    title: "Acceptance of Terms",
    body: (
      <p>
        By accessing or using this website, you agree to these terms. If you do
        not agree, please stop using the website. These terms apply alongside
        any requirements imposed by applicable Indian law.
      </p>
    ),
  },
  {
    title: "Website Usage",
    body: (
      <p>
        Use the website lawfully and do not interfere with its operation,
        attempt unauthorized access, or misuse its forms or content. Website
        information is provided for general information and may be updated or
        temporarily unavailable.
      </p>
    ),
  },
  {
    title: "Menu Information and Product Availability",
    body: (
      <p>
        Menu items, descriptions, images, and prices are provided as a guide.
        Items and ingredients may change and availability can vary. Please
        contact the store to confirm current availability or ask about
        ingredients before visiting. Images are illustrative and the served
        product may vary.
      </p>
    ),
  },
  {
    title: "Pricing and Changes",
    body: (
      <p>
        Prices shown on the website may be changed without notice and should be
        confirmed with the store before placing an enquiry or visiting. A price
        estimate in the bulk/event enquiry form is an estimate based on
        displayed menu prices, not an accepted order or final quote.
      </p>
    ),
  },
  {
    title: "Orders and Payments",
    body: (
      <p>
        The website does not provide online checkout or payment processing. Its
        bulk/event form prepares an enquiry for you to continue through
        WhatsApp; submitting the form does not itself confirm an order, price,
        or booking. Any order details and payment arrangements must be confirmed
        directly with Meatverse.
      </p>
    ),
  },
  {
    title: "Cancellations and Refunds",
    body: (
      <p>
        The website does not describe or process cancellations, refunds, or
        payments. If you have discussed or confirmed an order directly with the
        store, contact the store using the details below to clarify any
        applicable arrangements.
      </p>
    ),
  },
  {
    title: "Delivery or Pickup",
    body: (
      <p>
        The bulk/event enquiry flow identifies pickup as its fulfilment method.
        This website does not offer delivery checkout. Confirm collection
        arrangements directly with Meatverse when discussing an enquiry. The
        website cannot guarantee availability until details are confirmed with
        the store.
      </p>
    ),
  },
  {
    title: "Intellectual Property",
    body: (
      <p>
        Website text, branding, graphics, photographs, and other content belong
        to Meatverse or its respective rights holders. You may view the website
        for personal, non-commercial use. Do not copy, republish, modify, or
        commercially use website content without prior permission, except where
        applicable law allows.
      </p>
    ),
  },
  {
    title: "Limitation of Liability",
    body: (
      <p>
        To the extent permitted by applicable law, Meatverse is not responsible
        for losses arising from temporary website unavailability, reliance on
        information that has changed, or third-party websites and services
        linked from this site. Nothing in these terms limits liability where
        such limitation is not permitted by law.
      </p>
    ),
  },
  {
    title: "Changes to Terms",
    body: (
      <p>
        We may update these terms as the website or our practices change. The
        updated version will be posted on this page with a revised date.
        Continued use of the website after an update means you accept the
        revised terms.
      </p>
    ),
  },
  {
    title: "Contact Information",
    body: (
      <div className="space-y-4">
        <p>For questions about these terms, email</p>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-3">
          <a className="inline-flex min-h-12 min-w-0 items-center gap-3 rounded-xl border border-lime/25 bg-lime/[0.06] px-4 py-2 font-semibold text-foreground transition duration-200 hover:border-lime/55 hover:bg-lime/10 focus-visible:outline-lime sm:px-5" href={CONTACT.emailHref}>
            <Mail className="size-4 shrink-0 text-lime" aria-hidden />
            <span className="min-w-0 break-all">{CONTACT.email}</span>
          </a>
          <span className="px-1 text-xs font-semibold uppercase tracking-button text-muted">or call</span>
          <a className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-neon/25 bg-neon/[0.06] px-4 py-2 font-semibold text-foreground transition duration-200 hover:border-neon/55 hover:bg-neon/10 focus-visible:outline-lime sm:px-5" href={CONTACT.phoneHref}>
            <Phone className="size-4 shrink-0 text-neon" aria-hidden />
            {CONTACT.phone}.
          </a>
        </div>
        <p>You can also use our{" "}
          <Link className="font-semibold text-lime underline decoration-lime/40 underline-offset-4 transition hover:text-foreground focus-visible:outline-lime" href="/contact">
            contact page
            <ArrowUpRight className="ml-1 inline size-3.5" aria-hidden />
          </Link>
          .
        </p>
      </div>
    ),
  },
];

export default function TermsAndConditionsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="8 December 2026"
      sections={sections}
    />
  );
}
