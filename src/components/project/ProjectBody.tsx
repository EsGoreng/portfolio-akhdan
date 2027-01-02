import React from "react";
import Image from "next/image";
import { PortableText, type PortableTextComponents } from "next-sanity";
import type { TypedObject } from "@portabletext/types";
import { ArrowUpRight } from "lucide-react";
import { urlFor } from "@/sanity/lib/image";

interface PortableTextImageValue {
  _type: "image";
  asset?: { _ref?: string; _id?: string; url?: string };
  imageUrl?: string;
  dimensions?: { width?: number; height?: number; aspectRatio?: number };
  alt?: string;
  caption?: string;
}

interface CalloutValue {
  _type: "callout";
  title?: string;
  text?: string;
}

interface CodeBlockValue {
  _type: "codeBlock";
  filename?: string;
  language?: string;
  code?: string;
}

const portableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="my-5 text-[1.0625rem] leading-[1.82] text-ink-forest/90">
        {children}
      </p>
    ),
    h2: ({ children }) => (
      <h2 className="mt-14 mb-4 font-sans text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-[1.16] tracking-[-0.025em] text-ink-forest">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-10 mb-3 font-sans text-[clamp(1.2rem,1.7vw,1.45rem)] font-medium leading-[1.24] tracking-[-0.02em] text-ink-forest">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="mt-8 mb-2.5 font-sans text-sm font-semibold tracking-[0.1em] text-ink-muted uppercase">
        {children}
      </h4>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-8 border-l-2 border-accent-walnut bg-surface/65 py-4 pr-6 pl-6 text-[1.125rem] italic leading-[1.68] text-ink-forest">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="my-5 list-disc space-y-2.5 pl-6 text-[1.0625rem] leading-[1.78] text-ink-forest/90 marker:text-accent-walnut">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="my-5 list-decimal space-y-2.5 pl-6 text-[1.0625rem] leading-[1.78] text-ink-forest/90 marker:font-medium marker:text-ink-muted">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="pl-1">{children}</li>,
    number: ({ children }) => <li className="pl-1">{children}</li>,
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-semibold text-ink-forest">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    underline: ({ children }) => (
      <span className="underline decoration-line-soft underline-offset-4">
        {children}
      </span>
    ),
    "strike-through": ({ children }) => (
      <span className="line-through opacity-70">{children}</span>
    ),
    code: ({ children }) => (
      <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.875em] text-ink-forest">
        {children}
      </code>
    ),
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : "#";
      const isExternal =
        value?.openInNewTab !== false && /^https?:\/\//i.test(href);
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="inline-flex items-baseline gap-0.5 font-medium text-accent-walnut underline decoration-accent-walnut/40 underline-offset-4 transition-colors duration-200 hover:text-accent-walnut-hover hover:decoration-accent-walnut"
        >
          <span>{children}</span>
          {isExternal ? (
            <ArrowUpRight className="inline h-3.5 w-3.5 shrink-0 self-center" aria-hidden="true" />
          ) : null}
        </a>
      );
    },
  },
  types: {
    image: ({ value }: { value: PortableTextImageValue }) => {
      const builderUrl = value?.asset
        ? urlFor(value)?.width(1280).quality(82).auto("format").fit("max").url()
        : null;
      const fallbackUrl =
        value?.imageUrl && value.imageUrl.includes("cdn.sanity.io/")
          ? `${value.imageUrl}${value.imageUrl.includes("?") ? "&" : "?"}w=1280&auto=format&q=82&fit=max`
          : value?.imageUrl;
      const src = builderUrl || fallbackUrl;
      if (!src) return null;

      const width = Math.round(value.dimensions?.width || 1280);
      const height = Math.round(value.dimensions?.height || 760);

      return (
        <figure className="my-10">
          <div className="overflow-hidden rounded-[6px] border border-line-soft bg-surface">
            <Image
              src={src}
              alt={value.alt || value.caption || "Project illustration"}
              width={width}
              height={height}
              sizes="(max-width: 768px) 100vw, 740px"
              className="block h-auto w-full object-cover"
            />
          </div>
          {value.caption ? (
            <figcaption className="mt-3 text-xs leading-relaxed text-ink-muted">
              {value.caption}
            </figcaption>
          ) : null}
        </figure>
      );
    },
    callout: ({ value }: { value: CalloutValue }) => {
      if (!value?.text) return null;
      return (
        <aside className="my-8 rounded-[6px] border border-line-soft border-l-[3px] border-l-accent-walnut bg-surface px-6 py-5">
          {value.title ? (
            <p className="m-0 mb-2 text-xs font-semibold tracking-[0.12em] text-accent-walnut uppercase">
              {value.title}
            </p>
          ) : null}
          <p className="m-0 text-[0.975rem] leading-[1.72] text-ink-forest">
            {value.text}
          </p>
        </aside>
      );
    },
    codeBlock: ({ value }: { value: CodeBlockValue }) => {
      if (!value?.code) return null;
      return (
        <div className="my-8 overflow-hidden rounded-[6px] border border-line-soft bg-ink-forest text-on-photo">
          {value.filename || value.language ? (
            <div className="flex items-center justify-between border-b border-on-photo/12 px-4 py-2.5 text-xs text-on-photo/70">
              <span className="font-mono">{value.filename || "Snippet"}</span>
              {value.language ? (
                <span className="tracking-[0.08em] uppercase">
                  {value.language}
                </span>
              ) : null}
            </div>
          ) : null}
          <pre className="m-0 overflow-x-auto p-5 font-mono text-[0.875rem] leading-[1.68]">
            <code>{value.code}</code>
          </pre>
        </div>
      );
    },
  },
};

interface ProjectBodyProps {
  value: readonly Record<string, unknown>[];
}

export function ProjectBody({ value }: ProjectBodyProps) {
  return (
    <div className="project-article-body">
      <PortableText
        value={value as unknown as TypedObject[]}
        components={portableTextComponents}
      />
    </div>
  );
}
