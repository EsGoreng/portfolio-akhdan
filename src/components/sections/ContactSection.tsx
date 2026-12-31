import React from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import {
  CONTACT_SECTION_CONTENT,
  type ContactSectionContent,
} from "@/config/portfolio";
import { SectionHeader } from "@/components/ui/section-header";

interface ContactSectionProps {
  content?: ContactSectionContent;
}

/**
 * Editorial Contact section placed after OfferSection inside #curtainSheetLower.
 */
export function ContactSection({
  content = CONTACT_SECTION_CONTENT,
}: ContactSectionProps) {
  return (
    <section
      className="relative border-t border-line-soft bg-plaster px-[clamp(20px,3vw,48px)] pt-[clamp(56px,7vw,104px)] pb-[clamp(64px,8vw,116px)] text-ink-forest"
      id="contact"
      aria-labelledby="contactTitle"
    >
      <SectionHeader
        headingPrefix={content.headingPrefix}
        headingAccent={content.headingAccent}
        note={content.note}
        headingId="contactTitle"
        noteMaxWidthClass="max-w-[28ch]"
        className="mb-12"
      />

      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
        <div className="flex flex-col items-start gap-6">
          <p className="m-0 max-w-[44ch] font-sans text-[clamp(1.25rem,2vw,1.75rem)] font-normal leading-[1.38] tracking-[-0.02em] text-ink-forest">
            {content.lead}
          </p>

          <a
            href={content.emailHref}
            data-cursor="email"
            className="inline-flex items-center gap-2.5 rounded-full bg-ink-forest px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-on-photo uppercase no-underline transition-opacity duration-200 hover:opacity-85"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            {content.emailLabel}
          </a>
        </div>

        <ul className="m-0 flex list-none flex-col border-b border-line-soft p-0">
          {content.channels.map((channel) => (
            <li
              key={channel.label}
              className="border-t border-line-soft"
            >
              <a
                href={channel.href}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener noreferrer" : undefined}
                data-cursor={channel.external ? "visit" : "email"}
                className="group flex items-center justify-between gap-4 py-5 text-ink-forest no-underline transition-opacity duration-200 hover:opacity-70"
              >
                <span className="text-xs font-medium tracking-[0.12em] text-ink-muted uppercase">
                  {channel.label}
                </span>
                <span className="inline-flex items-center gap-2 text-sm font-medium text-ink-forest">
                  {channel.value}
                  <ArrowUpRight
                    className="h-4 w-4 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
