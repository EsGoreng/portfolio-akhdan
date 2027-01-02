import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { ProjectBody } from "@/components/project/ProjectBody";
import { getProjectBySlug } from "@/sanity/lib/fetchPortfolio";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);

  if (!data) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${data.project.name} — ${data.brandName}`,
    description:
      data.project.description ||
      `${data.project.name} (${data.project.category}) case study by ${data.brandName}.`,
  };
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getProjectBySlug(slug);

  if (!data) {
    notFound();
  }

  const { brandName, project, prevProject, nextProject } = data;
  const heroMedia = project.medias[0];
  const galleryMedias = project.medias.slice(1);
  const hasRichContent = Boolean(project.content && project.content.length > 0);

  return (
    <div className="min-h-screen bg-plaster text-ink-forest">
      {/* Top Editorial Navigation */}
      <header className="sticky top-0 z-30 border-b border-line-soft bg-[#F4EFE6]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-[clamp(20px,4vw,48px)] py-4">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-2.5 text-sm"
          >
            <Link
              href="/project"
              className="inline-flex shrink-0 items-center gap-2 font-medium text-ink-muted no-underline transition-colors duration-200 hover:text-ink-forest"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Projects</span>
            </Link>
            <span className="shrink-0 text-ink-muted/50" aria-hidden="true">
              /
            </span>
            <span className="truncate font-medium text-ink-forest">
              {project.name}
            </span>
          </nav>

          <Link
            href="/"
            className="text-sm font-semibold tracking-[-0.015em] text-ink-forest no-underline transition-opacity duration-200 hover:opacity-65"
          >
            {brandName}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-[clamp(20px,4vw,48px)] pt-[clamp(44px,6vw,88px)] pb-[clamp(64px,8vw,116px)]">
        {/* Editorial Article Header */}
        <article>
          <header className="mx-auto max-w-[880px]">
            <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium tracking-[0.12em] text-ink-muted uppercase">
              <span className="text-accent-walnut">{project.category}</span>
              {project.year ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                </>
              ) : null}
              {project.location ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{project.location}</span>
                </>
              ) : null}
            </div>

            <h1 className="m-0 font-sans text-[clamp(2.25rem,5.2vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.03em] text-ink-forest">
              {project.name}
            </h1>

            {project.description ? (
              <p className="mt-6 mb-0 max-w-[60ch] text-[clamp(1.1rem,1.6vw,1.35rem)] font-normal leading-[1.55] tracking-[-0.01em] text-ink-muted">
                {project.description}
              </p>
            ) : null}

            {/* Metadata Strip */}
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line-soft py-6 sm:grid-cols-4">
              {project.roles.length > 0 ? (
                <div>
                  <dt className="text-[11px] font-medium tracking-[0.12em] text-ink-muted uppercase">
                    Roles
                  </dt>
                  <dd className="m-0 mt-2 flex flex-col gap-0.5 text-sm font-medium text-ink-forest">
                    {project.roles.map((role) => (
                      <span key={role}>{role}</span>
                    ))}
                  </dd>
                </div>
              ) : null}

              {project.team ? (
                <div>
                  <dt className="text-[11px] font-medium tracking-[0.12em] text-ink-muted uppercase">
                    Team
                  </dt>
                  <dd className="m-0 mt-2 text-sm font-medium text-ink-forest">
                    {project.team}
                  </dd>
                </div>
              ) : null}

              {project.client?.name ? (
                <div>
                  <dt className="text-[11px] font-medium tracking-[0.12em] text-ink-muted uppercase">
                    Client
                  </dt>
                  <dd className="m-0 mt-2 text-sm font-medium text-ink-forest">
                    {project.client.url ? (
                      <a
                        href={project.client.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline decoration-line-soft underline-offset-4 transition-opacity duration-200 hover:opacity-70"
                      >
                        {project.client.name}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      project.client.name
                    )}
                  </dd>
                </div>
              ) : null}

              {project.recognitions && project.recognitions.length > 0 ? (
                <div>
                  <dt className="text-[11px] font-medium tracking-[0.12em] text-ink-muted uppercase">
                    Highlights
                  </dt>
                  <dd className="m-0 mt-2 flex flex-col gap-0.5 text-sm font-medium text-ink-forest">
                    {project.recognitions.map((rec) => (
                      <span key={rec}>{rec}</span>
                    ))}
                  </dd>
                </div>
              ) : null}
            </dl>

            {project.liveUrl ? (
              <div className="mt-6">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-ink-forest px-5 py-2.5 text-xs font-medium tracking-[0.06em] text-on-photo uppercase no-underline transition-opacity duration-200 hover:opacity-85"
                >
                  <span>Visit live project</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : null}
          </header>

          {/* Hero Visual */}
          {heroMedia ? (
            <figure className="mt-12 mb-0">
              <div
                className="overflow-hidden rounded-[8px] border border-line-soft"
                style={
                  heroMedia.imageUrl
                    ? undefined
                    : {
                        background: heroMedia.placeholderBg,
                        color: heroMedia.placeholderInk,
                      }
                }
              >
                {heroMedia.imageUrl ? (
                  <div className="relative aspect-[16/10] max-h-[680px] w-full bg-surface">
                    <Image
                      src={heroMedia.imageUrl}
                      alt={heroMedia.label || project.name}
                      fill
                      priority
                      sizes="(max-width: 1280px) 100vw, 1200px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex min-h-[340px] flex-col justify-between p-[clamp(24px,4vw,56px)] sm:min-h-[440px]">
                    <span className="text-xs font-medium tracking-[0.12em] uppercase opacity-75">
                      {heroMedia.label}
                    </span>
                    <div>
                      <p className="m-0 text-[clamp(1.75rem,3.5vw,3rem)] font-semibold leading-[1.08] tracking-[-0.025em]">
                        {project.name}
                      </p>
                      {heroMedia.caption ? (
                        <p className="m-0 mt-2 max-w-[48ch] text-base opacity-80">
                          {heroMedia.caption}
                        </p>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
              {heroMedia.caption || heroMedia.label ? (
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <span>{heroMedia.label}</span>
                  {heroMedia.caption ? <span>{heroMedia.caption}</span> : null}
                </figcaption>
              ) : null}
            </figure>
          ) : null}

          {/* Blog / Case Study Body (WYSIWYG Portable Text) */}
          <section
            className="mx-auto mt-14 max-w-[740px]"
            aria-label="Project details"
          >
            {hasRichContent ? (
              <ProjectBody value={project.content!} />
            ) : (
              <div className="rounded-[6px] border border-line-soft bg-surface/70 px-6 py-8">
                <p className="m-0 text-xs font-semibold tracking-[0.12em] text-accent-walnut uppercase">
                  Overview
                </p>
                <p className="mt-3 mb-0 text-[1.0625rem] leading-[1.8] text-ink-forest/90">
                  {project.description ||
                    "Detail lengkap project ini sedang disiapkan dan dapat ditulis langsung melalui editor WYSIWYG di Sanity Studio."}
                </p>
              </div>
            )}
          </section>

          {/* Additional Visual Gallery */}
          {galleryMedias.length > 0 ? (
            <section
              className="mt-16 border-t border-line-soft pt-12"
              aria-label="Project gallery"
            >
              <div className="mb-8 flex items-baseline justify-between gap-4">
                <h2 className="m-0 font-sans text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
                  Visual Gallery
                </h2>
                <span className="text-xs tabular-nums text-ink-muted">
                  {galleryMedias.length}{" "}
                  {galleryMedias.length === 1 ? "frame" : "frames"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {galleryMedias.map((media, idx) => {
                  const isFullSpan =
                    galleryMedias.length % 2 === 1 &&
                    idx === galleryMedias.length - 1;
                  return (
                    <figure
                      key={`${media.label}-${idx}`}
                      className={isFullSpan ? "m-0 md:col-span-2" : "m-0"}
                    >
                      <div
                        className="overflow-hidden rounded-[6px] border border-line-soft"
                        style={
                          media.imageUrl
                            ? undefined
                            : {
                                background: media.placeholderBg,
                                color: media.placeholderInk,
                              }
                        }
                      >
                        {media.imageUrl ? (
                          <div className="relative aspect-[16/10] w-full bg-surface">
                            <Image
                              src={media.imageUrl}
                              alt={media.label}
                              fill
                              sizes={
                                isFullSpan
                                  ? "(max-width: 1280px) 100vw, 1200px"
                                  : "(max-width: 768px) 100vw, 600px"
                              }
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex aspect-[16/10] flex-col justify-between p-6">
                            <span className="text-xs uppercase opacity-75">
                              {media.label}
                            </span>
                            {media.caption ? (
                              <p className="m-0 text-sm opacity-85">
                                {media.caption}
                              </p>
                            ) : null}
                          </div>
                        )}
                      </div>
                      <figcaption className="mt-2.5 flex items-baseline justify-between gap-3 text-xs text-ink-muted">
                        <span className="font-medium text-ink-forest">
                          {media.label}
                        </span>
                        {media.caption ? <span>{media.caption}</span> : null}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </section>
          ) : null}
        </article>

        {/* Previous / Next Project Navigation */}
        {prevProject || nextProject ? (
          <nav
            className="mt-20 grid grid-cols-1 gap-6 border-t border-line-soft pt-10 sm:grid-cols-2"
            aria-label="Project navigation"
          >
            <div>
              {prevProject ? (
                <Link
                  href={`/project/${prevProject.slug}`}
                  className="group flex flex-col gap-1.5 no-underline"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] text-ink-muted uppercase">
                    <ArrowLeft
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1"
                      aria-hidden="true"
                    />
                    Previous Project
                  </span>
                  <span className="text-lg font-medium text-ink-forest transition-opacity duration-200 group-hover:opacity-70">
                    {prevProject.name}
                  </span>
                </Link>
              ) : null}
            </div>

            <div className="sm:text-right">
              {nextProject ? (
                <Link
                  href={`/project/${nextProject.slug}`}
                  className="group inline-flex flex-col gap-1.5 no-underline sm:items-end"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] text-ink-muted uppercase">
                    Next Project
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-lg font-medium text-ink-forest transition-opacity duration-200 group-hover:opacity-70">
                    {nextProject.name}
                  </span>
                </Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </main>
    </div>
  );
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen bg-plaster"
          aria-busy="true"
          aria-label="Loading project"
        />
      }
    >
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
