import Link from "next/link";
import { Mail, Phone, ArrowUpRight } from "lucide-react";
import { LegalPage, type LegalSection } from "@/components/shared/LegalPage";
import { CONTACT, SITE } from "@/constants/site";
import { PAGE_SEO } from "@/constants/seo";
import { pageMetadata } from "@/lib/seo/page-metadata";

export const metadata = pageMetadata(PAGE_SEO.privacyPolicy);

const email = (
  <a
    className="inline-flex min-h-12 min-w-0 items-center gap-3 rounded-xl border border-lime/25 bg-lime/[0.06] px-4 py-2 font-semibold text-foreground transition duration-200 hover:border-lime/55 hover:bg-lime/10 focus-visible:outline-lime sm:px-5"
    href={CONTACT.emailHref}
  >
    <Mail className="size-4 shrink-0 text-lime" aria-hidden />
    <span className="min-w-0 break-all">{CONTACT.email}</span>
  </a>
);

const sections: readonly LegalSection[] = [
  {
    title: "Introduction",
    body: (
      <p>
        This Privacy Policy explains how {SITE.name} handles information when
        you visit this website, browse our menu, or contact us. We operate from
        Dindigul, Tamil Nadu, India. By using the website, you acknowledge this
        policy. Please do not submit personal information you do not want to
        share.
      </p>
    ),
  },
  {
    title: "Information We Collect",
    body: (
      <>
        <p>
          When you use an enquiry form, you may provide your name, phone number,
          message, and enquiry type. The bulk/event enquiry form can also
          include an event date and type, guest count, selected menu items,
          quantities, and notes.
        </p>
        <p>
          The site also uses analytics tools that may receive information about
          website and device activity, such as page views, interactions, browser
          or device details, and diagnostic or exception data. The precise
          information depends on the tool and its settings.
        </p>
      </>
    ),
  },
  {
    title: "How We Use Your Information",
    body: (
      <p>
        We use enquiry details to understand and respond to your request,
        discuss bulk or event enquiries, and provide customer support. Analytics
        information helps us understand website usage, maintain the site, and
        identify technical issues. The website records certain enquiry
        submission events through its analytics integration.
      </p>
    ),
  },
  {
    title: "Cookies and Tracking Technologies",
    body: (
      <p>
        Analytics and other website technologies may use cookies or similar
        identifiers, depending on the service configuration and your browser
        settings. We have not confirmed a separate cookie preference tool on
        this website. You can manage or block cookies through your browser;
        doing so may affect some website or analytics functionality.
      </p>
    ),
  },
  {
    title: "Google Analytics and PostHog",
    body: (
      <>
        <p>
          Google Analytics 4 is configured to load on the production website
          when a measurement ID is configured. PostHog is initialized when its
          public project token and host are configured. These services can
          collect usage and technical event data to provide analytics and
          diagnostics. Their processing is governed by their own terms and
          privacy policies.
        </p>
        <p>
          We do not represent that either service is enabled in every
          environment or that a particular event is collected unless the service
          is configured.
        </p>
      </>
    ),
  },
  {
    title: "Third-Party Services",
    body: (
      <p>
        Submitting a contact or bulk/event enquiry opens WhatsApp with your
        enquiry details prepared in a message. Your information is shared with
        WhatsApp only when you choose to continue or send it there, and WhatsApp
        then handles it under its own policies. The site also links to
        third-party services such as Google Maps and Instagram; their own
        privacy terms apply when you use them.
      </p>
    ),
  },
  {
    title: "Data Protection and Security",
    body: (
      <p>
        We take reasonable steps to protect information handled through the
        website. No internet transmission or storage method can be guaranteed
        completely secure. Please use care when sharing personal details through
        third-party messaging services.
      </p>
    ),
  },
  {
    title: "Data Retention",
    body: (
      <p>
        Enquiry information sent through WhatsApp is retained and handled in
        accordance with your and the recipient’s WhatsApp accounts and
        applicable service settings. We do not state a fixed retention period
        for information processed by analytics providers; their settings and
        policies govern their retention. Contact us to ask about information you
        have shared directly with Meatverse.
      </p>
    ),
  },
  {
    title: "User Privacy Rights",
    body: (
      <p>
        You may contact us to ask about, correct, or request deletion of
        personal information you have provided directly to us, subject to
        applicable law and legitimate record-keeping needs. Requests concerning
        information held by WhatsApp, Google, PostHog, or another provider
        should be directed to that provider. Applicable rights may depend on
        your location and the circumstances.
      </p>
    ),
  },
  {
    title: "Contact Information",
    body: (
      <div className="space-y-4">
        <p>For privacy questions or requests, email</p>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-3">
          {email}
          <span className="px-1 text-xs font-semibold uppercase tracking-button text-muted">or call</span>
        <a
          className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-neon/25 bg-neon/[0.06] px-4 py-2 font-semibold text-foreground transition duration-200 hover:border-neon/55 hover:bg-neon/10 focus-visible:outline-lime sm:px-5"
          href={CONTACT.phoneHref}
        >
          <Phone className="size-4 shrink-0 text-neon" aria-hidden />
          {CONTACT.phone}.
        </a>
        </div>
        <p>You can also use our{" "}
        <Link
          className="font-semibold text-lime underline decoration-lime/40 underline-offset-4 transition hover:text-foreground focus-visible:outline-lime"
          href="/contact"
        >
          contact page
          <ArrowUpRight className="ml-1 inline size-3.5" aria-hidden />
        </Link>
        .</p>
      </div>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="8 December 2026"
      sections={sections}
    />
  );
}
