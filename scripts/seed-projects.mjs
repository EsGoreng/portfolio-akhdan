import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@sanity/client";
import sharp from "sharp";

const ROOT = process.cwd();
const DRY_RUN = process.argv.includes("--dry-run");
const FORCE = process.argv.includes("--force");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(ROOT, ".env.local"));
loadEnvFile(path.join(ROOT, ".env"));

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-02-01";
const token =
  process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN;

function makeKey() {
  return crypto.randomBytes(6).toString("hex");
}

function p(text) {
  return {
    _type: "block",
    _key: makeKey(),
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: makeKey(), text, marks: [] }],
  };
}

function heading(level, text) {
  return {
    _type: "block",
    _key: makeKey(),
    style: level,
    markDefs: [],
    children: [{ _type: "span", _key: makeKey(), text, marks: [] }],
  };
}

function quote(text) {
  return {
    _type: "block",
    _key: makeKey(),
    style: "blockquote",
    markDefs: [],
    children: [{ _type: "span", _key: makeKey(), text, marks: [] }],
  };
}

function bullet(text) {
  return {
    _type: "block",
    _key: makeKey(),
    style: "normal",
    listItem: "bullet",
    level: 1,
    markDefs: [],
    children: [{ _type: "span", _key: makeKey(), text, marks: [] }],
  };
}

function callout(title, text) {
  return {
    _type: "callout",
    _key: makeKey(),
    title,
    text,
  };
}

function codeBlock(filename, language, code) {
  return {
    _type: "codeBlock",
    _key: makeKey(),
    filename,
    language,
    code,
  };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function generateEditorialImageBuffer({
  eyebrow,
  title,
  subtitle,
  bgFrom,
  bgTo,
  accent,
  ink,
}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgFrom}" />
          <stop offset="100%" stop-color="${bgTo}" />
        </linearGradient>
        <radialGradient id="glow" cx="82%" cy="18%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.34" />
          <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="1280" height="800" fill="url(#bg)" />
      <rect width="1280" height="800" fill="url(#glow)" />
      <rect x="56" y="56" width="1168" height="688" rx="14" fill="none" stroke="${ink}" stroke-opacity="0.16" stroke-width="1.5" />
      <text x="96" y="132" fill="${ink}" fill-opacity="0.72" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" letter-spacing="3">${escapeXml(eyebrow.toUpperCase())}</text>
      <text x="96" y="612" fill="${ink}" font-family="Segoe UI, Arial, sans-serif" font-size="68" font-weight="600" letter-spacing="-1.5">${escapeXml(title)}</text>
      <text x="96" y="666" fill="${ink}" fill-opacity="0.78" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="400">${escapeXml(subtitle)}</text>
    </svg>
  `;

  return sharp(Buffer.from(svg)).webp({ quality: 86 }).toBuffer();
}

const SEED_PROJECTS = [
  {
    name: "Meridian Workspace",
    slug: "meridian-workspace",
    featured: true,
    category: "Web Application",
    year: "2026",
    location: "Bandung, Indonesia",
    description:
      "End-to-end collaborative workspace combining modular workflow views, AI-assisted drafting, and clean API contracts for product teams.",
    roles: ["Fullstack Developer", "System Analyst"],
    team: "Solo Project",
    client: { name: "Personal Lab" },
    recognitions: ["End-to-End Build", "AI Workflow Architecture"],
    url: "https://meridian.example.com",
    medias: [
      {
        title: "Dashboard Overview",
        caption: "Real-time workspace & modular workflow layout",
        alt: "Meridian Workspace dashboard interface preview",
        palette: {
          bgFrom: "#122319",
          bgTo: "#345242",
          accent: "#9E562C",
          ink: "#FAF6EF",
        },
      },
      {
        title: "AI Assistant Flow",
        caption: "Context-aware drafting & automated task routing",
        alt: "Meridian Workspace AI assistant workflow",
        palette: {
          bgFrom: "#ECE5D8",
          bgTo: "#CFC4B0",
          accent: "#9E562C",
          ink: "#122319",
        },
      },
      {
        title: "System Architecture",
        caption: "Clean API contracts and scalable data pipelines",
        alt: "Meridian Workspace system architecture diagram",
        palette: {
          bgFrom: "#2B241E",
          bgTo: "#5A4333",
          accent: "#D99564",
          ink: "#FAF6EF",
        },
      },
    ],
    content: [
      heading("h2", "Context & Problem"),
      p(
        "Product teams often split planning, drafting, and operational status across too many disconnected tools. Meridian Workspace was designed to unify backlog triage, structured documentation, and AI-assisted drafting into a single calm interface."
      ),
      callout(
        "Core Objective",
        "Cut weekly sprint-prep overhead by keeping task states, specs, and AI summaries synchronized from one normalized data model."
      ),
      heading("h2", "Architecture & Engineering"),
      p(
        "The application runs on Next.js App Router with strict TypeScript contracts between server actions, database queries, and streaming AI responses."
      ),
      bullet("Modular entity model separating workspaces, streams, and AI runs."),
      bullet("Optimistic UI updates for keyboard-first backlog triage."),
      bullet("Structured prompt pipelines with deterministic JSON validation."),
      codeBlock(
        "src/lib/workflow/routeTask.ts",
        "typescript",
        `export async function routeTask(input: TaskDraft): Promise<RoutedTask> {\n  const priority = scorePriority(input.impact, input.urgency);\n  return {\n    ...input,\n    priority,\n    suggestedOwner: matchOwner(input.tags),\n  };\n}`
      ),
      quote(
        "Good operational software feels invisible when work is flowing and unmistakably clear when decisions need attention."
      ),
      heading("h2", "Outcome"),
      p(
        "The prototype validated an end-to-end build loop from requirements modeling to production-ready UI, establishing a reusable foundation for future client tools."
      ),
    ],
  },
  {
    name: "Karsa Brand & Design System",
    slug: "karsa-design-system",
    featured: true,
    category: "Art Direction",
    year: "2025",
    location: "Jakarta, Indonesia",
    description:
      "A cohesive editorial visual identity, typographic hierarchy, and token-driven component library built for a multi-product digital studio.",
    roles: ["Art Director", "UI Systems Designer"],
    team: "2 Designers, 2 Engineers",
    client: { name: "Karsa Collective" },
    recognitions: ["Design System Rollout"],
    url: "https://karsa.example.com",
    medias: [
      {
        title: "Editorial Grid & Type Scale",
        caption: "Responsive typographic hierarchy and warm plaster palette",
        alt: "Karsa design system typography specimen",
        palette: {
          bgFrom: "#24342B",
          bgTo: "#5A6B58",
          accent: "#E5C199",
          ink: "#FAF6EF",
        },
      },
      {
        title: "Token Architecture",
        caption: "Semantic surface, ink, and accent tokens synced to code",
        alt: "Karsa semantic design tokens preview",
        palette: {
          bgFrom: "#F4EFE6",
          bgTo: "#DDD2BF",
          accent: "#9E562C",
          ink: "#122319",
        },
      },
    ],
    content: [
      heading("h2", "Establishing Visual Cohesion"),
      p(
        "As Karsa expanded across editorial microsites and client dashboards, inconsistent spacing and ad-hoc component overrides slowed down delivery. We established one calm visual grammar grounded in warm paper surfaces and high-contrast forest ink."
      ),
      heading("h3", "Key Deliverables"),
      bullet("Semantic CSS custom properties shared across marketing and app UI."),
      bullet("Accessible contrast-checked color pairs and focus rings."),
      bullet("Developer handoff specs paired directly with Tailwind v4 theme tokens."),
      callout(
        "Design Principle",
        "Keep chrome quiet so photography, typography, and real product interactions carry the visual weight."
      ),
    ],
  },
  {
    name: "AlurOps Process Platform",
    slug: "alurops-process-platform",
    featured: true,
    category: "System Design",
    year: "2025",
    location: "Bandung, Indonesia",
    description:
      "Business process mapping and operational tracking system designed to eliminate manual approval bottlenecks across procurement and fulfillment.",
    roles: ["System Analyst", "Business Process Analyst", "Fullstack Developer"],
    team: "3 Engineers",
    client: { name: "Nusantara Logistics" },
    recognitions: ["42% Faster Approval Cycle"],
    medias: [
      {
        title: "Process Swimlanes & SLA Monitor",
        caption: "Live visibility across procurement handoffs and bottlenecks",
        alt: "AlurOps swimlane monitor dashboard",
        palette: {
          bgFrom: "#1C2922",
          bgTo: "#3B4F43",
          accent: "#B86B3B",
          ink: "#FAF6EF",
        },
      },
      {
        title: "Normalized Entity Blueprint",
        caption: "Audit-ready approval state machine and role permissions",
        alt: "AlurOps database entity blueprint",
        palette: {
          bgFrom: "#E7DFD1",
          bgTo: "#C9BDA7",
          accent: "#122319",
          ink: "#122319",
        },
      },
    ],
    content: [
      heading("h2", "Mapping the Existing Bottlenecks"),
      p(
        "Through stakeholder interviews and BPMN swimlane audits, we uncovered 11 redundant handoffs caused by spreadsheet-based approvals and missing status ownership."
      ),
      heading("h2", "System Redesign"),
      p(
        "We translated the revised workflow into an explicit finite state machine with role-based transitions, automated SLA reminders, and immutable audit logs."
      ),
      bullet("Normalized relational schema covering requests, approvals, and attachments."),
      bullet("Automated routing rules based on budget thresholds and department."),
      bullet("Real-time SLA dashboard highlighting stalled items before deadlines slip."),
    ],
  },
  {
    name: "Sora Editorial Reader",
    slug: "sora-editorial-reader",
    featured: false,
    category: "Web Experiment",
    year: "2025",
    location: "Remote",
    description:
      "Minimalist long-form reading web app focused on calm typography, keyboard navigation, and offline-first bookmarks.",
    roles: ["Frontend Developer", "Art Director"],
    team: "Solo Project",
    medias: [
      {
        title: "Reading Canvas",
        caption: "Distraction-free editorial reading layout",
        alt: "Sora Editorial Reader preview",
        palette: {
          bgFrom: "#1E2D24",
          bgTo: "#46584A",
          accent: "#C5895A",
          ink: "#FAF6EF",
        },
      },
    ],
    content: [
      heading("h2", "Overview"),
      p(
        "An exploration into digital reading comfort: generous margins, calibrated line height, and instant keyboard shortcuts for saving and annotating essays."
      ),
    ],
  },
  {
    name: "Rupa Archive Portal",
    slug: "rupa-archive-portal",
    featured: false,
    category: "Digital Archive",
    year: "2024",
    location: "Yogyakarta, Indonesia",
    description:
      "Searchable visual archive cataloging exhibition posters, architectural photography, and studio monographs.",
    roles: ["Fullstack Developer", "UI Designer"],
    team: "2 Members",
    medias: [
      {
        title: "Archive Index",
        caption: "Filterable editorial catalog with high-resolution lightbox",
        alt: "Rupa Archive Portal catalog preview",
        palette: {
          bgFrom: "#3A2F27",
          bgTo: "#6E5645",
          accent: "#E5C6A8",
          ink: "#FAF6EF",
        },
      },
    ],
    content: [
      heading("h2", "Overview"),
      p(
        "Built a structured Sanity-backed archive with taxonomy filters, fast full-text search, and responsive image pipelines tailored for high-detail print scans."
      ),
    ],
  },
  {
    name: "Loka Inventory Audit",
    slug: "loka-inventory-audit",
    featured: false,
    category: "Business Process",
    year: "2024",
    location: "Surabaya, Indonesia",
    description:
      "End-to-end warehouse stock-opname workflow redesign and lightweight barcode verification web tool.",
    roles: ["Business Process Analyst", "System Analyst"],
    team: "2 Analysts, 1 Engineer",
    medias: [
      {
        title: "Stock Verification Flow",
        caption: "Mobile-friendly barcode audit and variance reporting",
        alt: "Loka Inventory Audit workflow preview",
        palette: {
          bgFrom: "#29352E",
          bgTo: "#5D6B5E",
          accent: "#D29B6B",
          ink: "#FAF6EF",
        },
      },
    ],
    content: [
      heading("h2", "Overview"),
      p(
        "Redesigned monthly stock-opname procedures and specified a lightweight mobile web tool that cut reconciliation discrepancies and manual data entry."
      ),
    ],
  },
];

async function main() {
  if (!projectId || projectId === "your_project_id") {
    console.error(
      "Missing NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local. Please configure it first."
    );
    process.exit(1);
  }

  if (!DRY_RUN && !token) {
    console.error(
      [
        "Missing SANITY_API_WRITE_TOKEN in .env.local.",
        "Create an Editor token at https://www.sanity.io/manage -> your project -> API -> Tokens,",
        "then add SANITY_API_WRITE_TOKEN=... to .env.local and run `npm run seed:projects` again.",
      ].join("\n")
    );
    process.exit(1);
  }

  if (DRY_RUN) {
    console.log(
      `[dry-run] Would seed ${SEED_PROJECTS.length} project(s) to projectId="${projectId}" dataset="${dataset}":`
    );
    for (const item of SEED_PROJECTS) {
      console.log(
        `  - ${item.name} (/project/${item.slug}) [${item.featured ? "Selected" : "Archive"}] (${item.medias.length} media, ${item.content.length} content blocks)`
      );
    }
    return;
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
  });

  console.log(
    `Seeding ${SEED_PROJECTS.length} projects into Sanity (${projectId}/${dataset})...`
  );

  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (const item of SEED_PROJECTS) {
    const existing = await client.fetch(
      `*[_type == "project" && slug.current == $slug][0]{ _id }`,
      { slug: item.slug }
    );

    if (existing && !FORCE) {
      console.log(`  [skip] ${item.name} (${item.slug}) already exists`);
      skippedCount += 1;
      continue;
    }

    const uploadedMedias = [];
    for (let idx = 0; idx < item.medias.length; idx += 1) {
      const media = item.medias[idx];
      const buffer = await generateEditorialImageBuffer({
        eyebrow: `${item.category} · ${item.year}`,
        title: media.title,
        subtitle: media.caption,
        ...media.palette,
      });

      const asset = await client.assets.upload("image", buffer, {
        filename: `${item.slug}-${idx + 1}.webp`,
        contentType: "image/webp",
      });

      uploadedMedias.push({
        _type: "projectMedia",
        _key: makeKey(),
        title: media.title,
        caption: media.caption,
        image: {
          _type: "image",
          alt: media.alt,
          asset: {
            _type: "reference",
            _ref: asset._id,
          },
        },
      });
    }

    const docPayload = {
      _type: "project",
      name: item.name,
      slug: {
        _type: "slug",
        current: item.slug,
      },
      featured: item.featured,
      category: item.category,
      year: item.year,
      ...(item.location ? { location: item.location } : {}),
      description: item.description,
      content: item.content,
      roles: item.roles,
      team: item.team,
      ...(item.client ? { client: item.client } : {}),
      ...(item.recognitions ? { recognitions: item.recognitions } : {}),
      ...(item.url ? { url: item.url } : {}),
      medias: uploadedMedias,
    };

    if (existing && FORCE) {
      await client.patch(existing._id).set(docPayload).commit();
      console.log(`  [updated] ${item.name} (${item.slug})`);
      updatedCount += 1;
    } else {
      const created = await client.create(docPayload);
      console.log(`  [created] ${item.name} (${item.slug}) -> ${created._id}`);
      createdCount += 1;
    }
  }

  console.log(
    `Done! Created: ${createdCount}, Updated: ${updatedCount}, Skipped: ${skippedCount}.`
  );
}

main().catch((err) => {
  console.error("Failed to seed projects:", err);
  process.exit(1);
});
