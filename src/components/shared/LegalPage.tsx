import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Cookie, LockKeyhole, Scale, ScrollText, ShieldCheck, ShoppingBag, UserRoundCheck, CircleAlert } from "lucide-react";
import { PageWidth } from "@/components/shared/PageWidth";
import { ROUTES } from "@/constants/routes";

export type LegalSection = { title: string; body: ReactNode };

const SECTION_ICONS = {
  "Cookies and Tracking Technologies": Cookie,
  "Data Protection and Security": LockKeyhole,
  "User Privacy Rights": UserRoundCheck,
  "Orders and Payments": ShoppingBag,
  "Cancellations and Refunds": CircleAlert,
  "Limitation of Liability": Scale,
} as const;

export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: readonly LegalSection[];
}) {
  const isPrivacy = title === "Privacy Policy";
  const PageIcon = isPrivacy ? ShieldCheck : ScrollText;

  return (
    <div className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(ellipse_at_top,rgba(255,43,43,0.12),transparent_68%)]" aria-hidden />
      <PageWidth className="relative py-7 sm:py-10 md:py-14">
        <Link
          href={ROUTES.home}
          className="group mb-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface/70 px-4 text-xs font-bold uppercase tracking-button text-muted transition duration-200 hover:border-neon/50 hover:bg-surface-raised hover:text-foreground focus-visible:outline-lime sm:mb-8 sm:px-5 sm:text-sm"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />
          Back to Home
        </Link>

        <header className="relative mb-7 overflow-hidden rounded-2xl border border-line bg-surface/80 px-5 py-6 sm:mb-9 sm:rounded-3xl sm:px-8 sm:py-9 md:px-10 md:py-10">
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_right,rgba(140,222,31,0.08),transparent_70%)]" aria-hidden />
          <div className="relative flex items-start gap-4 sm:gap-5">
            <div className="hidden size-12 shrink-0 items-center justify-center rounded-xl border border-neon/30 bg-neon/10 text-neon sm:flex md:size-14">
              <PageIcon className="size-6 md:size-7" strokeWidth={1.7} aria-hidden />
            </div>
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-eyebrow text-lime">
                <PageIcon className="size-4 sm:hidden" aria-hidden />
                Meatverse · Legal
              </p>
              <h1 className="mt-3 max-w-4xl font-display text-4xl font-black uppercase italic leading-[0.95] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                {title}
              </h1>
              <p className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-background/70 px-3.5 text-xs font-medium text-muted sm:mt-5 sm:text-sm">
                <CalendarDays className="size-4 text-lime" aria-hidden />
                Last updated: {updated}
              </p>
            </div>
          </div>
        </header>

        <article className="mx-auto max-w-5xl space-y-3 sm:space-y-4">
          {sections.map((section, index) => {
            const isContact = section.title === "Contact Information";
            const isNotice = section.title === "Orders and Payments" || section.title === "Cancellations and Refunds" || section.title === "Limitation of Liability";
            const SectionIcon = SECTION_ICONS[section.title as keyof typeof SECTION_ICONS];
            const isLime = section.title === "Data Protection and Security" || section.title === "User Privacy Rights" || section.title === "Cookies and Tracking Technologies";
            return (
              <section
                key={section.title}
                className={`group scroll-mt-24 rounded-2xl border p-4 transition-colors duration-200 sm:p-6 md:p-7 ${isContact ? "border-lime/30 bg-[linear-gradient(115deg,rgba(140,222,31,0.055),rgba(12,12,12,0.92)_46%)]" : isNotice ? "border-neon/20 bg-neon/[0.025] hover:border-neon/35" : "border-line bg-surface/65 hover:border-lime/20"}`}
                aria-labelledby={`legal-section-${index}`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-xs font-bold tabular-nums sm:size-10 ${isContact || isLime ? "border-lime/30 text-lime" : "border-line text-muted"}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2
                      id={`legal-section-${index}`}
                      className={`flex items-center gap-2 font-display text-xl font-bold uppercase italic leading-tight sm:text-2xl md:text-3xl ${isContact || isLime ? "text-lime" : "text-foreground group-hover:text-lime"}`}
                    >
                      {section.title}
                      {SectionIcon && <SectionIcon className={`size-4 shrink-0 sm:size-5 ${isLime ? "text-lime" : "text-neon"}`} strokeWidth={1.8} aria-hidden />}
                    </h2>
                    <div className="mt-4 break-words text-sm leading-7 text-muted [overflow-wrap:anywhere] sm:mt-5 sm:text-base sm:leading-8">
                      {section.body}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </article>
      </PageWidth>
    </div>
  );
}
