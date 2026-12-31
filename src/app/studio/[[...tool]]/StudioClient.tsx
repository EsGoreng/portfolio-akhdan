"use client";

import React from "react";
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";
import { isSanityConfigured } from "@/sanity/env";

export function StudioClient() {
  if (!isSanityConfigured) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-plaster px-6 text-ink-forest">
        <div className="max-w-md border border-line-soft bg-surface p-8">
          <p className="m-0 text-xs font-semibold tracking-[0.12em] text-accent-walnut uppercase">
            Sanity Setup Required
          </p>
          <h1 className="m-0 mt-3 text-2xl font-medium tracking-[-0.02em]">
            Connect your Sanity Project ID
          </h1>
          <p className="m-0 mt-3 text-sm leading-relaxed text-ink-muted">
            Create a{" "}
            <code className="rounded bg-plaster px-1.5 py-0.5 text-xs text-ink-forest">
              .env.local
            </code>{" "}
            file (see{" "}
            <code className="rounded bg-plaster px-1.5 py-0.5 text-xs text-ink-forest">
              .env.local.example
            </code>
            ) and set{" "}
            <code className="rounded bg-plaster px-1.5 py-0.5 text-xs text-ink-forest">
              NEXT_PUBLIC_SANITY_PROJECT_ID
            </code>{" "}
            and{" "}
            <code className="rounded bg-plaster px-1.5 py-0.5 text-xs text-ink-forest">
              NEXT_PUBLIC_SANITY_DATASET
            </code>
            , then restart the dev server to open Sanity Studio.
          </p>
        </div>
      </main>
    );
  }

  return <NextStudio config={config} />;
}
