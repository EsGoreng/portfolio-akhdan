import * as React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FolderCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Headline shown inside the folder tab. */
  title: string;
  /** Supporting line under the title (e.g. category). */
  subtitle?: string;
  /** Prominent figure in the footer (e.g. year or count). */
  count?: React.ReactNode;
  /** Supporting label next to the figure (e.g. "Selected" / "Archive"). */
  countLabel?: string;
  /** Right-aligned footer metadata (e.g. primary role or location). */
  meta?: string;
  /** Cover image URL. Falls back to the editorial forest/walnut gradient. */
  cover?: string;
  /** Alt text for the cover image. */
  coverAlt?: string;
  /** Optional custom CSS background fallback when cover image is omitted. */
  coverFallbackBg?: string;
  /** Enable hover/focus lift and folder reveal motion. Default: true. */
  interactive?: boolean;
}

/**
 * Folder silhouette fitted to the inner (inside-bezel) viewBox (516x494).
 * Extends past left/right/bottom edges so the panel never reveals a hairline
 * seam while sliding down on hover.
 */
const FOLDER_PATH =
  "M-2,151 a16,16 0 0 1 16,-16 h247 " +
  "c26.6,0 59.3,59 76,59 " +
  "h149 a32,32 0 0 1 32,32 v368 " +
  "a32,32 0 0 1 -32,32 h-456 a32,32 0 0 1 -32,-32 Z";

const EDITORIAL_FALLBACK_GRADIENT = [
  "radial-gradient(62% 76% at 80% 108%, rgba(158, 86, 44, 0.42) 0%, rgba(158, 86, 44, 0) 70%)",
  "radial-gradient(96% 88% at 24% 124%, rgba(107, 117, 94, 0.5) 0%, rgba(18, 35, 25, 0) 76%)",
  "linear-gradient(160deg, #122319 0%, #233B2E 52%, #445646 100%)",
].join(",");

const THEME_TOKENS = [
  "[--folder-card-bezel:var(--color-surface)]",
  "[--folder-card-surface:#E3DACB]",
  "[--folder-card-panel-from:#FAF6EF]",
  "[--folder-card-panel-to:var(--color-surface)]",
  "[--folder-card-title:var(--color-ink-forest)]",
  "[--folder-card-subtitle:var(--color-ink-muted)]",
  "[--folder-card-accent:var(--color-accent-walnut)]",
].join(" ");

export function FolderCard({
  title,
  subtitle,
  count,
  countLabel,
  meta,
  cover,
  coverAlt = "",
  coverFallbackBg,
  interactive = true,
  className,
  ...props
}: FolderCardProps) {
  const gradientId = React.useId();

  return (
    <div
      className={cn(
        "group/folder w-full select-none font-sans [container-type:inline-size]",
        THEME_TOKENS,
        interactive &&
          "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 active:-translate-y-1 active:scale-[0.99] group-hover:-translate-y-2 group-focus-visible:-translate-y-2 group-active:-translate-y-1 group-active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:group-hover:translate-y-0",
        className
      )}
      {...props}
    >
      {/* Outer Bezel */}
      <div className="relative box-border aspect-[544/522] w-full rounded-[8.46cqw] border border-line-soft bg-[var(--folder-card-bezel)] p-[2.57cqw] shadow-[0_2cqw_4.5cqw_-2cqw_rgba(18,35,25,0.22)] transition-shadow duration-500 group-hover/folder:shadow-[0_3.2cqw_6.5cqw_-2.2cqw_rgba(18,35,25,0.3)] group-hover:shadow-[0_3.2cqw_6.5cqw_-2.2cqw_rgba(18,35,25,0.3)]">
        <div className="relative h-full w-full overflow-hidden rounded-[5.88cqw] bg-[var(--folder-card-surface)]">
          {/* Cover Layer */}
          <div className="absolute top-0 right-px left-px h-[54%] overflow-hidden">
            <div
              className={cn(
                "relative h-full w-full origin-bottom",
                interactive &&
                  "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/folder:scale-[1.07] group-hover:scale-[1.07] group-focus-visible:scale-[1.07] motion-reduce:transition-none motion-reduce:group-hover/folder:scale-100 motion-reduce:group-hover:scale-100"
              )}
            >
              {cover ? (
                <Image
                  src={cover}
                  alt={coverAlt || title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  draggable={false}
                  className="object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  style={{
                    background: coverFallbackBg || EDITORIAL_FALLBACK_GRADIENT,
                  }}
                  className="h-full w-full"
                />
              )}
            </div>
          </div>

          {/* Folder Front: Panel + Tab Copy */}
          <div className="absolute inset-y-0 -right-px -left-px overflow-hidden">
            <div
              className={cn(
                "absolute inset-0",
                interactive &&
                  "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/folder:translate-y-[8%] group-hover:translate-y-[8%] group-focus-visible:translate-y-[8%] motion-reduce:transition-none motion-reduce:group-hover/folder:translate-y-0 motion-reduce:group-hover:translate-y-0"
              )}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 516 494"
                preserveAspectRatio="none"
                className="absolute inset-0 block h-full w-full"
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0"
                      stopColor="var(--folder-card-panel-from)"
                    />
                    <stop
                      offset="1"
                      stopColor="var(--folder-card-panel-to)"
                    />
                  </linearGradient>
                </defs>
                <path
                  d={FOLDER_PATH}
                  fill={`url(#${gradientId})`}
                  stroke={`url(#${gradientId})`}
                  strokeWidth="2"
                />
              </svg>

              {/* Tab Copy */}
              <div className="absolute top-[29.5cqw] right-[32cqw] left-[4.78cqw] leading-none">
                <h2 className="m-0 truncate text-[4.5cqw] font-semibold tracking-[-0.015em] text-[var(--folder-card-title)]">
                  {title}
                </h2>
                {subtitle ? (
                  <p className="mt-[2.1cqw] mb-0 truncate text-[3.8cqw] font-normal tracking-[0.005em] text-[var(--folder-card-subtitle)]">
                    {subtitle}
                  </p>
                ) : null}
              </div>

              {/* Subtle corner open indicator inside folder body */}
              <span
                aria-hidden="true"
                className="absolute top-[41cqw] right-[4.78cqw] inline-flex h-[7.2cqw] w-[7.2cqw] items-center justify-center rounded-full border border-line-soft text-[var(--folder-card-subtitle)] transition-colors duration-300 group-hover/folder:border-[var(--folder-card-accent)] group-hover/folder:bg-[var(--folder-card-accent)] group-hover/folder:text-on-photo group-hover:border-[var(--folder-card-accent)] group-hover:bg-[var(--folder-card-accent)] group-hover:text-on-photo"
              >
                <ArrowUpRight className="h-[3.6cqw] w-[3.6cqw]" />
              </span>
            </div>
          </div>

          {/* Stationary Footer */}
          {count || countLabel || meta ? (
            <div className="absolute inset-x-[4.78cqw] bottom-[4.4cqw] flex items-baseline justify-between gap-[3cqw] leading-none text-[var(--folder-card-title)]">
              {count || countLabel ? (
                <p className="m-0 flex shrink-0 items-baseline">
                  {count ? (
                    <span className="text-[7.2cqw] font-semibold tracking-[-0.02em] tabular-nums">
                      {count}
                    </span>
                  ) : null}
                  {countLabel ? (
                    <span
                      className={cn(
                        "text-[3.6cqw] font-medium tracking-[0.06em] text-[var(--folder-card-subtitle)] uppercase",
                        Boolean(count) && "ml-[1.8cqw]"
                      )}
                    >
                      {countLabel}
                    </span>
                  ) : null}
                </p>
              ) : (
                <span aria-hidden="true" />
              )}
              {meta ? (
                <p className="m-0 truncate text-right text-[3.7cqw] font-medium text-[var(--folder-card-title)]">
                  {meta}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default FolderCard;
