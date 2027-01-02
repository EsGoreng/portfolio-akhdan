import { cn } from "@/lib/utils";
import { MoveRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export interface CinematicItemProps {
  id: string;
  href?: string;
  title: string;
  location: string;
  src: string;
  alt: string;
}

export interface CinematicListProps {
  title?: string;
  subtitle?: string;
  items?: readonly CinematicItemProps[];
  showHeader?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: CinematicItemProps[] = [
  {
    id: "1",
    title: "Alpine Lodge",
    location: "Switzerland",
    src: "https://cdn.21st.dev/assets/mirror/13/136a9ebd61301d447caa0b36be502f9ee34efbf02d3fc5b486d4e1b58665e325.jpg",
    alt: "Snowy mountains",
  },
  {
    id: "2",
    title: "Desert Oasis",
    location: "Morocco",
    src: "https://cdn.21st.dev/assets/mirror/29/2960d6713f067e764e9d6dc6efda70bf3bd5f4565622a172b66e322db6dd2e92.jpg",
    alt: "Desert dunes",
  },
  {
    id: "3",
    title: "Coastal Villa",
    location: "Amalfi Coast",
    src: "https://cdn.21st.dev/assets/mirror/49/49bbd3006839a54893ff0c73dfe07e05210806d2805413d9440b3d8cc9bcfd95.jpg",
    alt: "Coastal view",
  },
  {
    id: "4",
    title: "Urban Loft",
    location: "New York",
    src: "https://cdn.21st.dev/assets/mirror/3e/3ec3530692fd0fdaf48ea23992a81be8e1a179245feb0f34962e69967765f861.jpg",
    alt: "City skyline",
  },
];

function CinematicListItem({
  id,
  href,
  title,
  location,
  src,
  alt,
}: CinematicItemProps) {
  const containerClassName = cn(
    "group relative flex w-full cursor-pointer flex-col justify-center overflow-hidden border-b border-line-soft no-underline",
    // Height Transition: fast start, slow end (Quartz ease)
    "transition-[height] duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]",
    // Mobile: fixed height / Desktop: starts compact, expands moderately on hover
    "h-16 md:hover:h-[260px]"
  );

  const innerContent = (
    <>
      {/* Background Image Layer */}
      <div className="absolute inset-0 z-0 h-full w-full opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="scale-110 object-cover transition-transform duration-1000 ease-out group-hover:scale-100"
        />
        {/* Gradient Overlay: Stronger at bottom for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      </div>

      {/* Content Layer */}
      <div className="relative z-10 flex w-full items-center justify-between px-0 transition-[padding] duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] md:group-hover:px-6">
        {/* Left Side: ID & Title */}
        <div className="flex items-center gap-5 md:gap-8">
          <span className="w-4 font-sans text-xs font-medium text-ink-muted tabular-nums transition-colors duration-500 group-hover:text-white/70">
            {id}
          </span>

          <div className="flex flex-col">
            <h3
              className={cn(
                "m-0 font-sans text-lg font-semibold uppercase tracking-tight text-ink-forest md:text-3xl",
                "transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]",
                "group-hover:-translate-y-1 group-hover:text-white"
              )}
            >
              {title}
            </h3>
            {/* Reveal Location underneath title on Mobile, hide on Desktop (since it's on the right) */}
            <span className="block text-xs font-medium uppercase tracking-widest text-ink-muted md:hidden">
              {location}
            </span>
          </div>
        </div>

        {/* Right Side: Metadata & Action */}
        <div className="flex items-center gap-4 md:gap-8">
          {/* Location: Slides in from bottom on desktop hover */}
          <span className="hidden translate-y-8 text-sm font-bold uppercase tracking-widest text-transparent opacity-0 transition-[transform,opacity,color] duration-700 group-hover:translate-y-0 group-hover:text-white group-hover:opacity-100 md:block">
            {location}
          </span>

          {/* Icon Circle */}
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-500",
              "border-line-soft text-ink-muted",
              "group-hover:scale-110 group-hover:border-white group-hover:bg-white group-hover:text-black"
            )}
          >
            <MoveRight className="h-4 w-4 transition-transform duration-500 group-hover:-rotate-45" />
          </div>
        </div>
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} data-cursor="open" className={containerClassName}>
        {innerContent}
      </Link>
    );
  }

  return (
    <div data-cursor="preview" className={containerClassName}>
      {innerContent}
    </div>
  );
}

function CinematicList({
  title = "Exclusive Destinations",
  subtitle = "Explore the collection",
  items = DEFAULT_ITEMS,
  showHeader = true,
  className,
}: CinematicListProps) {
  return (
    <div className={cn("w-full", showHeader && "pt-16 pb-8", className)}>
      <div className="w-full">
        {showHeader ? (
          <div className="mb-8 flex items-end justify-between gap-4">
            <h3 className="m-0 font-sans text-[clamp(1.6rem,2.4vw,2.15rem)] font-medium leading-tight tracking-[-0.02em] text-ink-forest">
              {title}
            </h3>
            <span className="hidden text-sm leading-snug text-ink-muted md:block">
              {subtitle}
            </span>
          </div>
        ) : null}

        <div className="flex flex-col border-t border-line-soft">
          {items.map((item) => (
            <CinematicListItem key={item.id} {...item} />
          ))}
        </div>
      </div>
    </div>
  );
}

export { CinematicList };
