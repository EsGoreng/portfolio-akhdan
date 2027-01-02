import React from "react";
import Link from "next/link";
import type { SelectedProjectItem } from "@/config/portfolio";

interface ProjectMetadataProps {
  project: SelectedProjectItem;
}

export function ProjectMetadata({ project }: ProjectMetadataProps) {
  const detailHref = `/project/${project.slug}`;
  const isExternalLiveLink = Boolean(
    project.projectLink?.url && /^https?:\/\//i.test(project.projectLink.url)
  );

  return (
    <div className="mt-5 px-[clamp(20px,3vw,48px)] font-sans text-[clamp(14px,0.97vw,16px)] leading-[1.25] text-ink-forest">
      {/* Top Row */}
      <div className="grid grid-cols-12 items-start gap-x-[1.3888888889vw] max-lg:grid-cols-8 max-lg:gap-x-2 max-lg:gap-y-4">
        {/* Index + Project Name + Type */}
        <div className="col-[1/4] flex items-baseline gap-1.5 max-lg:col-[1/9]">
          <span className="mr-6 shrink-0 tabular-nums max-md:mr-3">
            {project.number}
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <Link
              href={detailHref}
              data-cursor="open"
              className="font-medium no-underline transition-opacity duration-200 hover:underline hover:underline-offset-[3px] hover:opacity-70"
            >
              {project.name}
            </Link>
            <span className="opacity-35">{project.type}</span>
          </div>
        </div>

        {/* Recognitions (desktop) */}
        <div className="col-[4/6] flex flex-col max-lg:hidden">
          {project.recognitions?.map((rec) => (
            <span key={rec}>{rec}</span>
          ))}
        </div>

        {/* Date / Year (desktop) */}
        <div className="col-[7/9] tabular-nums max-lg:hidden">
          {project.year}
        </div>

        {/* Links (mobile only) */}
        <div className="hidden flex-wrap items-center gap-x-4 gap-y-1 max-lg:col-[1/5] max-lg:flex max-lg:self-end">
          <Link
            href={detailHref}
            data-cursor="open"
            className="font-medium underline underline-offset-[3px] transition-opacity duration-200 hover:opacity-65"
          >
            Read case study
          </Link>
          {isExternalLiveLink && project.projectLink ? (
            <a
              href={project.projectLink.url}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="visit"
              className="opacity-65 underline underline-offset-[3px] transition-opacity duration-200 hover:opacity-100"
            >
              {project.projectLink.text}
            </a>
          ) : null}
        </div>

        {/* Team & Agency */}
        <div className="col-[10/13] flex flex-col max-lg:col-[5/9] max-lg:self-end max-lg:text-right">
          <span>{project.teamText}</span>
          {project.agency ? (
            project.agency.url ? (
              <a
                href={project.agency.url}
                target="_blank"
                rel="noreferrer"
                data-cursor="open"
                className="w-fit opacity-60 transition-opacity duration-200 hover:opacity-100 max-lg:ml-auto"
              >
                {project.agency.name}
              </a>
            ) : (
              <span className="opacity-60">{project.agency.name}</span>
            )
          ) : null}
        </div>
      </div>

      {/* Bottom Row (desktop) */}
      <div className="mt-8 grid grid-cols-12 items-end gap-x-[1.3888888889vw] max-lg:hidden">
        <div className="col-[1/10] flex items-baseline gap-1.5">
          <span
            className="invisible mr-6 shrink-0 tabular-nums"
            aria-hidden="true"
          >
            {project.number}
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link
              href={detailHref}
              data-cursor="open"
              className="font-medium underline underline-offset-[3px] transition-opacity duration-200 hover:opacity-65"
            >
              Read case study
            </Link>
            {isExternalLiveLink && project.projectLink ? (
              <a
                href={project.projectLink.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="visit"
                className="opacity-65 underline underline-offset-[3px] transition-opacity duration-200 hover:opacity-100"
              >
                {project.projectLink.text}
              </a>
            ) : null}
          </div>
        </div>

        <div className="col-[10/13] flex flex-col">
          <span className="mb-1 opacity-35">{project.rolesLabel}</span>
          {project.roles.map((role) => (
            <span key={role}>{role}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
