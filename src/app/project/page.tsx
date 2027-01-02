import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectLibraryHero } from "@/components/project/ProjectLibraryHero";
import { FolderCard } from "@/components/ui/folder-card";
import { getAllProjects } from "@/sanity/lib/fetchPortfolio";

export const metadata: Metadata = {
  title: "Projects — Akhdan Fadhil",
  description:
    "Selected case studies and project write-ups covering web engineering, art direction, and system design.",
};

async function ProjectIndexContent() {
  const { brandName, projects } = await getAllProjects();

  return (
    <div className="min-h-screen bg-plaster text-ink-forest">
      <header className="sticky top-0 z-30 border-b border-line-soft bg-[#F4EFE6]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-[clamp(20px,4vw,48px)] py-4">
          <Link
            href="/#selectedProjects"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-forest no-underline transition-opacity duration-200 hover:opacity-65"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold tracking-[-0.015em] text-ink-forest no-underline transition-opacity duration-200 hover:opacity-65"
          >
            {brandName}
          </Link>
        </div>
      </header>

      <ProjectLibraryHero />

      <main
        id="projectGrid"
        className="mx-auto max-w-[1280px] px-[clamp(20px,4vw,48px)] pt-[clamp(48px,6vw,84px)] pb-[clamp(64px,8vw,116px)]"
      >
        <ul className="m-0 grid list-none grid-cols-1 gap-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link
                href={`/project/${project.slug}`}
                className="group block rounded-[28px] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-walnut"
              >
                <FolderCard
                  title={project.name}
                  subtitle={project.category}
                  meta={project.meta}
                  cover={project.coverUrl}
                  coverAlt={project.coverAlt}
                  coverFallbackBg={project.coverFallbackBg}
                />
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export default function ProjectIndexPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen bg-plaster"
          aria-busy="true"
          aria-label="Loading projects"
        />
      }
    >
      <ProjectIndexContent />
    </Suspense>
  );
}
