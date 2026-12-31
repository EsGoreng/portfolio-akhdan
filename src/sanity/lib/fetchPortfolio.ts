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
  type SelectedProjectItem,
  type SelectedProjectsContent,
} from "@/config/portfolio";
import { SITE_CHROME } from "@/config/site";
import { client } from "./client";
import { CONTACT_QUERY, PERSONAL_QUERY, PROJECTS_QUERY } from "./queries";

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
  description?: string;
  email?: string;
  socials?: Array<{
    platform?: string;
    handle?: string;
    url?: string;
  }>;
}

interface SanityProjectDoc {
  _id: string;
  number?: string;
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

function formatCategoryType(category?: string): string {
  const clean = category?.trim();
  if (!clean) return "(Project)";
  return clean.startsWith("(") && clean.endsWith(")") ? clean : `(${clean})`;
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

    const contactEmail = contactDoc?.email || CONTACT_SECTION_CONTENT.email;
    const contactChannels: ContactChannel[] | undefined = contactDoc
      ? [
          {
            label: "Email",
            value: contactEmail,
            href: `mailto:${contactEmail}`,
          },
          ...(contactDoc.socials ?? [])
            .filter((s) => Boolean(s.platform && s.url))
            .map((s) => ({
              label: s.platform ?? "",
              value: s.handle || s.url || "",
              href: s.url ?? "#",
              external: true,
            })),
        ]
      : undefined;

    const contact: ContactSectionContent = contactDoc
      ? {
          ...CONTACT_SECTION_CONTENT,
          lead: contactDoc.description ?? CONTACT_SECTION_CONTENT.lead,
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
        number: doc.number || String(idx + 1).padStart(2, "0"),
        name: doc.name || "Untitled Project",
        type: formatCategoryType(doc.category),
        year: doc.year || "",
        recognitions: doc.recognitions,
        teamText: doc.team || "",
        agency: doc.client?.name
          ? { name: doc.client.name, url: doc.client.url }
          : undefined,
        projectLink: doc.url
          ? { text: "Project link", url: doc.url }
          : undefined,
        rolesLabel: "Roles",
        roles: doc.roles ?? [],
        medias: (doc.medias ?? []).map((media, mIdx) => {
          const fallback =
            DEFAULT_MEDIA_PLACEHOLDERS[mIdx % DEFAULT_MEDIA_PLACEHOLDERS.length];
          return {
            label: media.title || `0${mIdx + 1} / Preview`,
            caption: media.caption,
            imageUrl: media.imageUrl,
            placeholderBg: fallback.bg,
            placeholderInk: fallback.ink,
          };
        }),
      })
    );

    const archiveItems: ArchiveProjectItem[] = archiveDocs
      .filter((doc) => Boolean(doc.medias?.[0]?.imageUrl))
      .map((doc) => ({
        id: doc._id,
        title: doc.name || "Untitled Project",
        location: doc.location || doc.year || "",
        src: doc.medias?.[0]?.imageUrl || "",
        alt: doc.medias?.[0]?.imageAlt || doc.name || "Project preview",
      }));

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
