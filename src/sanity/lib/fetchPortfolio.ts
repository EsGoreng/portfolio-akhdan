import { cacheLife, cacheTag } from "next/cache";
import {
  ABOUT_SECTION_CONTENT,
  CONTACT_SECTION_CONTENT,
  CONTENT_SECTION_DATA,
  EDITORIAL_BRIDGE_CONTENT,
  SELECTED_PROJECTS_CONTENT,
  type AboutSectionContent,
  type ArchiveProjectItem,
  type ContactChannel,
  type ContactSectionContent,
  type ContentSectionData,
  type EditorialBridgeContent,
  type EditorialBridgeSlide,
  type ProjectDetailItem,
  type ProjectNavItem,
  type SelectedProjectItem,
  type SelectedProjectMedia,
  type SelectedProjectsContent,
} from "@/config/portfolio";
import { SITE_CHROME } from "@/config/site";
import { client } from "./client";
import {
  CONTACT_QUERY,
  PERSONAL_QUERY,
  PROJECT_BY_SLUG_QUERY,
  PROJECT_INDEX_QUERY,
  PROJECT_NAV_QUERY,
  PROJECTS_QUERY,
} from "./queries";

type SanityRoleEntry =
  | string
  | {
      title?: string;
      description?: string;
      caption?: string;
    };

interface SanityPersonalDoc {
  name?: string;
  headline?: string;
  description?: string[];
  roles?: SanityRoleEntry[];
  cvFileUrl?: string;
  cvFileName?: string;
  education?: Array<{
    degree?: string;
    institution?: string;
    period?: string;
    description?: string;
  }>;
}

interface SanityContactDoc {
  email?: string;
  linkedin?: string;
  github?: string;
  instagram?: string;
}

interface SanityProjectDoc {
  _id: string;
  slug?: string;
  name?: string;
  featured?: boolean;
  category?: string;
  year?: string;
  location?: string;
  description?: string;
  roles?: string[];
  team?: string;
  client?: { name?: string; url?: string };
  recognitions?: string[];
  url?: string;
  medias?: Array<{
    title?: string;
    caption?: string;
    imageUrl?: string;
    imageAlt?: string;
  }>;
  content?: Record<string, unknown>[];
}

export interface ProjectDetailPayload {
  brandName: string;
  project: ProjectDetailItem;
  prevProject: ProjectNavItem | null;
  nextProject: ProjectNavItem | null;
}

interface SanityProjectIndexDoc {
  _id: string;
  slug?: string;
  name?: string;
  featured?: boolean;
  category?: string;
  location?: string;
  primaryRole?: string;
  mediaCount?: number;
  coverUrl?: string;
  coverAlt?: string;
}

export interface ProjectIndexItem {
  slug: string;
  name: string;
  category: string;
  meta: string;
  coverUrl?: string;
  coverAlt: string;
  coverFallbackBg: string;
}

export interface ProjectIndexPayload {
  brandName: string;
  projects: ProjectIndexItem[];
}

export interface PortfolioCmsPayload {
  brandName: string;
  roleSection: EditorialBridgeContent;
  about: AboutSectionContent;
  selectedProjects: SelectedProjectsContent;
  archiveProjects: ContentSectionData;
  contact: ContactSectionContent;
}

const DEFAULT_MEDIA_PLACEHOLDERS = [
  {
    bg: "linear-gradient(135deg, #1B3126 0%, #345242 52%, #6B755E 100%)",
    ink: "#FAF6EF",
  },
  {
    bg: "linear-gradient(135deg, #E2D9C8 0%, #CBBFA9 55%, #9E8F76 100%)",
    ink: "#122319",
  },
  {
    bg: "linear-gradient(135deg, #2D2620 0%, #5B4333 55%, #9E562C 100%)",
    ink: "#FAF6EF",
  },
] as const;

const DEFAULT_FALLBACK: PortfolioCmsPayload = {
  brandName: SITE_CHROME.brandName,
  roleSection: EDITORIAL_BRIDGE_CONTENT,
  about: ABOUT_SECTION_CONTENT,
  selectedProjects: SELECTED_PROJECTS_CONTENT,
  archiveProjects: CONTENT_SECTION_DATA,
  contact: CONTACT_SECTION_CONTENT,
};

function splitRoleTitleLines(title: string): string[] {
  const trimmed = title.trim();
  if (!trimmed) return [];
  if (trimmed.includes("\n")) {
    return trimmed
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }
  const words = trimmed.split(/\s+/);
  if (words.length <= 3) return words;
  // Group middle words into 3 balanced lines (e.g. "Fullstack AI Assisted Developer" -> ["Fullstack", "AI Assisted", "Developer"])
  return [words[0], words.slice(1, -1).join(" "), words[words.length - 1]];
}

function normalizePersonalRoles(
  rawRoles?: SanityRoleEntry[]
): Array<{ title: string; caption: string }> {
  if (!rawRoles || rawRoles.length === 0) return [];
  return rawRoles
    .map((entry) => {
      if (typeof entry === "string") {
        return { title: entry.trim(), caption: "" };
      }
      return {
        title: entry.title?.trim() ?? "",
        caption: (entry.description ?? entry.caption)?.trim() ?? "",
      };
    })
    .filter((item) => Boolean(item.title));
}

function formatSocialDisplay(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
}

function formatCategoryType(category?: string): string {
  const clean = category?.trim();
  if (!clean) return "(Project)";
  return clean.startsWith("(") && clean.endsWith(")") ? clean : `(${clean})`;
}

function slugifyFallback(value?: string, fallbackId?: string): string {
  const base = (value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || fallbackId || "project";
}

function mapProjectMedias(
  medias?: SanityProjectDoc["medias"],
  imageWidth = 1440
): SelectedProjectMedia[] {
  return (medias ?? []).map((media, mIdx) => {
    const fallback =
      DEFAULT_MEDIA_PLACEHOLDERS[mIdx % DEFAULT_MEDIA_PLACEHOLDERS.length];
    return {
      label: media.title || `0${mIdx + 1} / Preview`,
      caption: media.caption,
      imageUrl: optimizeSanityImageUrl(media.imageUrl, imageWidth),
      placeholderBg: fallback.bg,
      placeholderInk: fallback.ink,
    };
  });
}

function mapDocToProjectDetail(
  doc: SanityProjectDoc,
  fallbackIndex = 0
): ProjectDetailItem {
  const slug = doc.slug?.trim() || slugifyFallback(doc.name, doc._id);
  return {
    slug,
    number: String(fallbackIndex + 1).padStart(2, "0"),
    name: doc.name || "Untitled Project",
    category: doc.category?.trim() || "Project",
    year: doc.year || "",
    location: doc.location,
    featured: doc.featured !== false,
    description: doc.description?.trim() || "",
    roles: doc.roles ?? [],
    team: doc.team || "",
    client: doc.client?.name
      ? { name: doc.client.name, url: doc.client.url }
      : undefined,
    recognitions: doc.recognitions,
    liveUrl: doc.url,
    medias: mapProjectMedias(doc.medias, 1600),
    content: doc.content,
  };
}

function getFallbackProjectDetails(): ProjectDetailItem[] {
  const selected: ProjectDetailItem[] = SELECTED_PROJECTS_CONTENT.items.map(
    (item) => ({
      slug: item.slug,
      number: item.number,
      name: item.name,
      category: item.type.replace(/^\(|\)$/g, ""),
      year: item.year,
      featured: true,
      description:
        "An end-to-end digital product combining modular workflow architecture, AI-assisted drafting, and a cohesive editorial interface.",
      roles: item.roles,
      team: item.teamText,
      client: item.agency,
      recognitions: item.recognitions,
      liveUrl:
        item.projectLink?.url && !item.projectLink.url.startsWith("#")
          ? item.projectLink.url
          : undefined,
      medias: item.medias,
    })
  );

  const archive: ProjectDetailItem[] = CONTENT_SECTION_DATA.items.map(
    (item, idx) => ({
      slug: item.slug,
      number: String(selected.length + idx + 1).padStart(2, "0"),
      name: item.title,
      category: "Archive",
      year: "",
      location: item.location,
      featured: false,
      description: `${item.title} — ${item.location}.`,
      roles: [],
      team: "",
      medias: [
        {
          label: `01 / ${item.title}`,
          caption: item.location,
          imageUrl: item.src,
          placeholderBg: DEFAULT_MEDIA_PLACEHOLDERS[0].bg,
          placeholderInk: DEFAULT_MEDIA_PLACEHOLDERS[0].ink,
        },
      ],
    })
  );

  return [...selected, ...archive];
}

/**
 * Fetches domain portfolio data (About, Projects, Contact) from Sanity CMS
 * and maps it onto the UI section models, preserving all UI chrome in code
 * and falling back gracefully to local defaults.
 */
export async function getPortfolioContent(): Promise<PortfolioCmsPayload> {
  "use cache";
  cacheLife("max");
  cacheTag("portfolio", "personal", "contact", "project");

  if (!client) {
    return DEFAULT_FALLBACK;
  }

  try {
    const [personalDoc, contactDoc, projectDocs] = await Promise.all([
      client.fetch<SanityPersonalDoc | null>(PERSONAL_QUERY),
      client.fetch<SanityContactDoc | null>(CONTACT_QUERY),
      client.fetch<SanityProjectDoc[]>(PROJECTS_QUERY),
    ]);

    const normalizedRoles = normalizePersonalRoles(personalDoc?.roles);
    const roleSlides: EditorialBridgeSlide[] = normalizedRoles.map((role) => ({
      titleLines: splitRoleTitleLines(role.title),
      caption: role.caption,
    }));

    const brandName = personalDoc?.name?.trim() || SITE_CHROME.brandName;

    const roleSection: EditorialBridgeContent =
      roleSlides.length > 0
        ? {
            ...EDITORIAL_BRIDGE_CONTENT,
            slides: roleSlides,
          }
        : EDITORIAL_BRIDGE_CONTENT;

    const about: AboutSectionContent = personalDoc
      ? {
          ...ABOUT_SECTION_CONTENT,
          lead: personalDoc.headline ?? ABOUT_SECTION_CONTENT.lead,
          paragraphs:
            personalDoc.description && personalDoc.description.length > 0
              ? personalDoc.description
              : ABOUT_SECTION_CONTENT.paragraphs,
          disciplines:
            normalizedRoles.length > 0
              ? normalizedRoles.map((r) => r.title)
              : ABOUT_SECTION_CONTENT.disciplines,
          cvDownload: {
            ...ABOUT_SECTION_CONTENT.cvDownload,
            href:
              personalDoc.cvFileUrl || ABOUT_SECTION_CONTENT.cvDownload.href,
            fileName:
              personalDoc.cvFileName ||
              ABOUT_SECTION_CONTENT.cvDownload.fileName,
          },
          education:
            personalDoc.education && personalDoc.education.length > 0
              ? personalDoc.education.map((edu) => ({
                  degree: edu.degree ?? "",
                  institution: edu.institution ?? "",
                  period: edu.period ?? "",
                  note: edu.description,
                }))
              : ABOUT_SECTION_CONTENT.education,
        }
      : ABOUT_SECTION_CONTENT;

    const contactEmail =
      contactDoc?.email?.trim() || CONTACT_SECTION_CONTENT.email;
    const contactChannels: ContactChannel[] | undefined = contactDoc
      ? [
          {
            label: "Email",
            value: contactEmail,
            href: `mailto:${contactEmail}`,
          },
          ...(
            [
              { label: "LinkedIn", url: contactDoc.linkedin },
              { label: "GitHub", url: contactDoc.github },
              { label: "Instagram", url: contactDoc.instagram },
            ] as Array<{ label: string; url?: string }>
          )
            .filter((item): item is { label: string; url: string } =>
              Boolean(item.url?.trim())
            )
            .map((item) => {
              const href = item.url.trim();
              return {
                label: item.label,
                value: formatSocialDisplay(href),
                href,
                external: true,
              };
            }),
        ]
      : undefined;

    const contact: ContactSectionContent = contactDoc
      ? {
          ...CONTACT_SECTION_CONTENT,
          email: contactEmail,
          emailHref: `mailto:${contactEmail}`,
          channels:
            contactChannels && contactChannels.length > 0
              ? contactChannels
              : CONTACT_SECTION_CONTENT.channels,
        }
      : CONTACT_SECTION_CONTENT;

    const featuredDocs = (projectDocs ?? []).filter(
      (doc) => doc.featured !== false
    );
    const archiveDocs = (projectDocs ?? []).filter(
      (doc) => doc.featured === false
    );

    const selectedItems: SelectedProjectItem[] = featuredDocs.map(
      (doc, idx) => ({
        slug: doc.slug?.trim() || slugifyFallback(doc.name, doc._id),
        number: String(idx + 1).padStart(2, "0"),
        name: doc.name || "Untitled Project",
        type: formatCategoryType(doc.category),
        year: doc.year || "",
        recognitions: doc.recognitions,
        teamText: doc.team || "",
        agency: doc.client?.name
          ? { name: doc.client.name, url: doc.client.url }
          : undefined,
        projectLink: doc.url
          ? { text: "Live project", url: doc.url }
          : undefined,
        rolesLabel: "Roles",
        roles: doc.roles ?? [],
        medias: mapProjectMedias(doc.medias),
      })
    );

    const archiveItems: ArchiveProjectItem[] = archiveDocs
      .filter((doc) => Boolean(doc.medias?.[0]?.imageUrl))
      .map((doc, idx) => {
        const slug = doc.slug?.trim() || slugifyFallback(doc.name, doc._id);
        return {
          id: String(idx + 1).padStart(2, "0"),
          slug,
          href: `/project/${slug}`,
          title: doc.name || "Untitled Project",
          location: doc.location || doc.year || "",
          src: doc.medias?.[0]?.imageUrl || "",
          alt: doc.medias?.[0]?.imageAlt || doc.name || "Project preview",
        };
      });

    return {
      brandName,
      roleSection,
      about,
      selectedProjects:
        selectedItems.length > 0
          ? { ...SELECTED_PROJECTS_CONTENT, items: selectedItems }
          : SELECTED_PROJECTS_CONTENT,
      archiveProjects:
        archiveItems.length > 0
          ? { ...CONTENT_SECTION_DATA, items: archiveItems }
          : CONTENT_SECTION_DATA,
      contact,
    };
  } catch (err) {
    console.warn("[Sanity] Falling back to local portfolio data:", err);
    return DEFAULT_FALLBACK;
  }
}

function optimizeSanityImageUrl(
  url?: string,
  width = 960
): string | undefined {
  if (!url) return undefined;
  if (!url.includes("cdn.sanity.io/")) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}w=${width}&auto=format&q=80&fit=max`;
}

function getFallbackProjectIndexItems(): ProjectIndexItem[] {
  return getFallbackProjectDetails().map((project, idx) => {
    const cover = project.medias[0];
    const mediaCount = project.medias.length;
    const meta =
      project.roles[0] ||
      project.location ||
      (mediaCount > 0
        ? `${mediaCount} ${mediaCount === 1 ? "Frame" : "Frames"}`
        : "Case Study");

    return {
      slug: project.slug,
      name: project.name,
      category: project.category,
      meta,
      coverUrl: optimizeSanityImageUrl(cover?.imageUrl, 960),
      coverAlt: project.name,
      coverFallbackBg:
        cover?.placeholderBg ||
        DEFAULT_MEDIA_PLACEHOLDERS[idx % DEFAULT_MEDIA_PLACEHOLDERS.length].bg,
    };
  });
}

export async function getAllProjects(): Promise<ProjectIndexPayload> {
  "use cache";
  cacheLife("max");
  cacheTag("portfolio", "personal", "project");

  if (!client) {
    return {
      brandName: SITE_CHROME.brandName,
      projects: getFallbackProjectIndexItems(),
    };
  }

  try {
    const [personalDoc, projectDocs] = await Promise.all([
      client.fetch<SanityPersonalDoc | null>(PERSONAL_QUERY),
      client.fetch<SanityProjectIndexDoc[]>(PROJECT_INDEX_QUERY),
    ]);

    const brandName = personalDoc?.name?.trim() || SITE_CHROME.brandName;
    const projects: ProjectIndexItem[] =
      projectDocs && projectDocs.length > 0
        ? projectDocs.map((doc, idx) => {
            const name = doc.name || "Untitled Project";
            const mediaCount = doc.mediaCount ?? 0;
            const meta =
              doc.primaryRole ||
              doc.location ||
              (mediaCount > 0
                ? `${mediaCount} ${mediaCount === 1 ? "Frame" : "Frames"}`
                : "Case Study");

            return {
              slug: doc.slug?.trim() || slugifyFallback(doc.name, doc._id),
              name,
              category: doc.category?.trim() || "Project",
              meta,
              coverUrl: optimizeSanityImageUrl(doc.coverUrl, 960),
              coverAlt: doc.coverAlt || name,
              coverFallbackBg:
                DEFAULT_MEDIA_PLACEHOLDERS[
                  idx % DEFAULT_MEDIA_PLACEHOLDERS.length
                ].bg,
            };
          })
        : getFallbackProjectIndexItems();

    return { brandName, projects };
  } catch (err) {
    console.warn("[Sanity] Falling back to local project list:", err);
    return {
      brandName: SITE_CHROME.brandName,
      projects: getFallbackProjectIndexItems(),
    };
  }
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectDetailPayload | null> {
  "use cache";
  cacheLife("max");
  cacheTag("portfolio", "personal", "project", `project:${slug}`);

  if (!client) {
    const fallbacks = getFallbackProjectDetails();
    const index = fallbacks.findIndex((p) => p.slug === slug);
    if (index === -1) return null;
    const prev = index > 0 ? fallbacks[index - 1] : null;
    const next = index < fallbacks.length - 1 ? fallbacks[index + 1] : null;
    return {
      brandName: SITE_CHROME.brandName,
      project: fallbacks[index],
      prevProject: prev
        ? {
            slug: prev.slug,
            number: prev.number,
            name: prev.name,
            category: prev.category,
          }
        : null,
      nextProject: next
        ? {
            slug: next.slug,
            number: next.number,
            name: next.name,
            category: next.category,
          }
        : null,
    };
  }

  try {
    const [personalDoc, doc, navDocs] = await Promise.all([
      client.fetch<SanityPersonalDoc | null>(PERSONAL_QUERY),
      client.fetch<SanityProjectDoc | null>(PROJECT_BY_SLUG_QUERY, { slug }),
      client.fetch<
        Array<{
          slug?: string;
          name?: string;
          category?: string;
        }>
      >(PROJECT_NAV_QUERY),
    ]);

    const brandName = personalDoc?.name?.trim() || SITE_CHROME.brandName;

    if (!doc) {
      const fallbacks = getFallbackProjectDetails();
      const fbIndex = fallbacks.findIndex((p) => p.slug === slug);
      if (fbIndex === -1) return null;
      return {
        brandName,
        project: fallbacks[fbIndex],
        prevProject: null,
        nextProject: null,
      };
    }

    const navList: ProjectNavItem[] = (navDocs ?? [])
      .filter((item): item is { slug: string; name?: string; category?: string } =>
        Boolean(item.slug)
      )
      .map((item, idx) => ({
        slug: item.slug,
        number: String(idx + 1).padStart(2, "0"),
        name: item.name || "Untitled Project",
        category: item.category?.trim() || "Project",
      }));

    const currentIdx = navList.findIndex((item) => item.slug === slug);
    const prevProject = currentIdx > 0 ? navList[currentIdx - 1] : null;
    const nextProject =
      currentIdx >= 0 && currentIdx < navList.length - 1
        ? navList[currentIdx + 1]
        : null;

    return {
      brandName,
      project: mapDocToProjectDetail(doc, Math.max(currentIdx, 0)),
      prevProject,
      nextProject,
    };
  } catch (err) {
    console.warn(`[Sanity] Failed fetching project "${slug}":`, err);
    return null;
  }
}
