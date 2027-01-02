export interface HeroContent {
  ariaLabel: string;
  headlineLines: readonly string[];
  scrollCue: string;
}

export interface EditorialBridgeSlide {
  titleLines: readonly string[];
  caption: string;
}

export interface EditorialBridgeContent {
  locationLabel: string;
  slides: readonly EditorialBridgeSlide[];
}

export interface AboutEducationItem {
  degree: string;
  institution: string;
  period: string;
  note?: string;
}

export interface AboutSectionContent {
  eyebrow: string;
  headingPrefix: string;
  headingAccent: string;
  note: string;
  lead: string;
  paragraphs: readonly string[];
  disciplines: readonly string[];
  cvDownload: {
    label: string;
    href: string;
    fileName: string;
  };
  educationTitle: string;
  education: readonly AboutEducationItem[];
}

export interface SelectedProjectMedia {
  label: string;
  caption?: string;
  /** Optional real screenshot/image path in public/ (renders editorial placeholder when omitted). */
  imageUrl?: string;
  /** Placeholder background gradient when imageUrl is not provided. */
  placeholderBg: string;
  /** Placeholder foreground text color. */
  placeholderInk: string;
}

export interface SelectedProjectItem {
  slug: string;
  number: string;
  name: string;
  type: string;
  year: string;
  recognitions?: readonly string[];
  teamText: string;
  agency?: {
    name: string;
    url?: string;
  };
  projectLink?: {
    text: string;
    url: string;
  };
  rolesLabel: string;
  roles: readonly string[];
  medias: readonly SelectedProjectMedia[];
}

export interface ProjectNavItem {
  slug: string;
  number: string;
  name: string;
  category: string;
}

export interface ProjectDetailItem {
  slug: string;
  number: string;
  name: string;
  category: string;
  year: string;
  location?: string;
  featured: boolean;
  description: string;
  roles: readonly string[];
  team: string;
  client?: {
    name: string;
    url?: string;
  };
  recognitions?: readonly string[];
  liveUrl?: string;
  medias: readonly SelectedProjectMedia[];
  content?: readonly Record<string, unknown>[];
}

export interface SelectedProjectsContent {
  eyebrow: string;
  headingPrefix: string;
  headingAccent: string;
  note: string;
  items: readonly SelectedProjectItem[];
}

export interface LibraryShowcaseContent {
  ariaLabel: string;
  lines: readonly string[];
}

export interface OutdoorShowcaseContent {
  ariaLabel: string;
  lines: readonly string[];
}

export interface ArchiveProjectItem {
  id: string;
  slug: string;
  href?: string;
  title: string;
  location: string;
  src: string;
  alt: string;
}

export interface ContentSectionData {
  eyebrow: string;
  headingPrefix: string;
  headingAccent: string;
  note: string;
  items: readonly ArchiveProjectItem[];
}

export interface NeedDemoStep {
  label: string;
  outcome: string;
}

export interface NeedItem {
  id: string;
  icon: "workflow" | "cpu" | "palette" | "database";
  title: string;
  subtitle: string;
  headline: string;
  description: string;
  demoInput: string;
  demoSteps: readonly [NeedDemoStep, NeedDemoStep, NeedDemoStep];
  tools: readonly string[];
  ctaLabel: string;
  ctaHref: string;
  details: readonly string[];
}

export interface OfferSectionContent {
  eyebrow: string;
  headingPrefix: string;
  headingAccent: string;
  rightNote: string;
  promptLabel: string;
  replayLabel: string;
  moreDetailsLabel: string;
  lessDetailsLabel: string;
  items: readonly NeedItem[];
}

export interface ContactChannel {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export interface ContactSectionContent {
  headingPrefix: string;
  headingAccent: string;
  note: string;
  lead: string;
  emailLabel: string;
  email: string;
  emailHref: string;
  channels: readonly ContactChannel[];
}

export const HERO_CONTENT: HeroContent = {
  ariaLabel:
    "Driven by creativity, shaped by technology, and inspired by endless possibilities.",
  headlineLines: [
    "Driven by creativity,",
    "shaped by technology,",
    "and inspired by",
    "endless possibilities.",
  ],
  scrollCue: "Scroll down",
};

export const EDITORIAL_BRIDGE_CONTENT: EditorialBridgeContent = {
  locationLabel: "Based in Indonesia",
  slides: [
    {
      titleLines: ["Fullstack", "AI Assisted", "Developer"],
      caption:
        "Building end-to-end web applications from interface to backend, combining clean engineering with AI-assisted workflows for faster, more reliable delivery.",
    },
    {
      titleLines: ["Art", "Director"],
      caption:
        "Shaping visual direction, brand systems, and digital layouts so every product and campaign feels cohesive and intentional.",
    },
    {
      titleLines: ["System", "Analyst"],
      caption:
        "Translating complex business requirements into scalable software architectures, clean data flows, and reliable digital systems.",
    },
    {
      titleLines: ["Business", "Process", "Analyst"],
      caption:
        "Mapping end-to-end workflows, identifying bottlenecks, and aligning operations with practical digital solutions for measurable efficiency.",
    },
  ],
};

export const ABOUT_SECTION_CONTENT: AboutSectionContent = {
  eyebrow: "About",
  headingPrefix: "A closer",
  headingAccent: "look.",
  note: "Combining engineering, design, and systems thinking.",
  lead: "I'm Akhdan Fadhil, a developer and designer based in Indonesia.",
  paragraphs: [
    "I work across fullstack AI-assisted development, art direction, system analysis, and business process analysis. From mapping workflows and data models to shaping the visual direction and interface, I focus on making software clear and reliable.",
  ],
  disciplines: [
    "Fullstack AI-Assisted Development",
    "Art Direction",
    "System Analysis",
    "Business Process Analysis",
  ],
  cvDownload: {
    label: "Download CV",
    href: "/cv-akhdan-fadhil.pdf",
    fileName: "CV-Akhdan-Fadhil.pdf",
  },
  educationTitle: "Education",
  education: [
    {
      degree: "Bachelor of Information Systems / Informatics",
      institution: "Telkom University",
      period: "2020 — 2024",
      note: "Focused on software engineering, system analysis, and business process modeling.",
    },
  ],
};

export const SELECTED_PROJECTS_CONTENT: SelectedProjectsContent = {
  eyebrow: "Curated work",
  headingPrefix: "Selected",
  headingAccent: "projects.",
  note: "Drag horizontally to explore each project preview.",
  items: [
    {
      slug: "meridian-workspace",
      number: "01",
      name: "Meridian Workspace",
      type: "(Web Application)",
      year: "2026",
      recognitions: ["End-to-End Build"],
      teamText: "Solo Project",
      agency: { name: "Personal Lab" },
      projectLink: { text: "Live project", url: "#selectedProjects" },
      rolesLabel: "Roles",
      roles: ["Fullstack Developer", "System Analyst"],
      medias: [
        {
          label: "01 / Dashboard Overview",
          caption: "Real-time workspace & modular workflow layout",
          imageUrl:
            "https://dummyimage.com/1200x700/1b3126/faf6ef&text=Meridian+01+-+Dashboard",
          placeholderBg: "linear-gradient(135deg, #1B3126 0%, #345242 52%, #6B755E 100%)",
          placeholderInk: "#FAF6EF",
        },
        {
          label: "02 / AI Assistant Flow",
          caption: "Context-aware drafting & automated task routing",
          imageUrl:
            "https://dummyimage.com/1200x700/e2d9c8/122319&text=Meridian+02+-+AI+Flow",
          placeholderBg: "linear-gradient(135deg, #E2D9C8 0%, #CBBFA9 55%, #9E8F76 100%)",
          placeholderInk: "#122319",
        },
        {
          label: "03 / System Architecture",
          caption: "Clean API contracts and scalable data pipelines",
          imageUrl:
            "https://dummyimage.com/1200x700/2d2620/faf6ef&text=Meridian+03+-+Architecture",
          placeholderBg: "linear-gradient(135deg, #2D2620 0%, #5B4333 55%, #9E562C 100%)",
          placeholderInk: "#FAF6EF",
        },
      ],
    },
  ],
};

export const LIBRARY_SHOWCASE_CONTENT: LibraryShowcaseContent = {
  ariaLabel: "Designing Ideas. Engineering Possibilities.",
  lines: ["Designing", "Ideas.", "Engineering", "Possibilities."],
};

export const OUTDOOR_SHOWCASE_CONTENT: OutdoorShowcaseContent = {
  ariaLabel: "Quiet Craft. Open Horizons.",
  lines: ["Quiet", "Craft.", "Open", "Horizons."],
};

export const CONTENT_SECTION_DATA: ContentSectionData = {
  eyebrow: "Archive",
  headingPrefix: "Project",
  headingAccent: "Archive.",
  note: "Hover over an entry to preview the project.",
  items: [
    {
      id: "1",
      slug: "alpine-lodge",
      href: "/project/alpine-lodge",
      title: "Alpine Lodge",
      location: "Switzerland",
      src: "https://cdn.21st.dev/assets/mirror/13/136a9ebd61301d447caa0b36be502f9ee34efbf02d3fc5b486d4e1b58665e325.jpg",
      alt: "Snowy mountains",
    },
    {
      id: "2",
      slug: "desert-oasis",
      href: "/project/desert-oasis",
      title: "Desert Oasis",
      location: "Morocco",
      src: "https://cdn.21st.dev/assets/mirror/29/2960d6713f067e764e9d6dc6efda70bf3bd5f4565622a172b66e322db6dd2e92.jpg",
      alt: "Desert dunes",
    },
    {
      id: "3",
      slug: "coastal-villa",
      href: "/project/coastal-villa",
      title: "Coastal Villa",
      location: "Amalfi Coast",
      src: "https://cdn.21st.dev/assets/mirror/49/49bbd3006839a54893ff0c73dfe07e05210806d2805413d9440b3d8cc9bcfd95.jpg",
      alt: "Coastal view",
    },
    {
      id: "4",
      slug: "urban-loft",
      href: "/project/urban-loft",
      title: "Urban Loft",
      location: "New York",
      src: "https://cdn.21st.dev/assets/mirror/3e/3ec3530692fd0fdaf48ea23992a81be8e1a179245feb0f34962e69967765f861.jpg",
      alt: "City skyline",
    },
  ],
};

export const OFFER_SECTION_CONTENT: OfferSectionContent = {
  eyebrow: "Built around your needs",
  headingPrefix: "What I offer",
  headingAccent: "to you.",
  rightNote: "Choose a need. See what it could look like.",
  promptLabel: "What would you like to build?",
  replayLabel: "Replay",
  moreDetailsLabel: "More details",
  lessDetailsLabel: "Less details",
  items: [
    {
      id: "fullstack-ai",
      icon: "cpu",
      title: "Fullstack AI Assisted Developer",
      subtitle: "Idea to live product",
      headline: "Ship faster with clean code.",
      description:
        "End-to-end web applications from responsive UI to reliable backend, accelerated by AI-assisted workflows.",
      demoInput: "Product Backlog",
      demoSteps: [
        { label: "Sprint Plan", outcome: "Prioritized user stories" },
        { label: "Build & Ship", outcome: "Working increment" },
        { label: "Review & Iterate", outcome: "Feedback into next sprint" },
      ],
      tools: ["Next.js", "TypeScript", "AI Workflows"],
      ctaLabel: "Discuss my web app",
      ctaHref: "mailto:itsnaakhdan25@gmail.com?subject=Fullstack%20AI%20Assisted%20Development",
      details: [
        "Responsive frontend engineering built with React, Next.js, and Tailwind CSS.",
        "Structured API contracts, database modeling, and maintainable backend logic.",
        "AI-assisted development workflows that speed up delivery without sacrificing quality.",
      ],
    },
    {
      id: "art-director",
      icon: "palette",
      title: "Art Director",
      subtitle: "Cohesive visual direction",
      headline: "Shape a look people remember.",
      description:
        "Visual direction, brand systems, and visual layouts built for clarity and consistency across every touchpoint.",
      demoInput: "Creative Brief",
      demoSteps: [
        { label: "Visual Direction", outcome: "Clear visual tone" },
        { label: "Grid & Type", outcome: "Balanced hierarchy" },
        { label: "Brand System", outcome: "Cohesive tokens" },
      ],
      tools: ["Art Direction", "Typography", "Design Systems"],
      ctaLabel: "Discuss visual direction",
      ctaHref: "mailto:itsnaakhdan25@gmail.com?subject=Art%20Direction",
      details: [
        "End-to-end visual direction across web products, digital interfaces, and brand campaigns.",
        "Typography, color, and grid systems that give complex content structure and readability.",
        "Practical design guidelines and developer-ready handoff specs.",
      ],
    },
    {
      id: "system-analyst",
      icon: "database",
      title: "System Analyst",
      subtitle: "Scalable system design",
      headline: "Turn requirements into architecture.",
      description:
        "Translate complex business needs into clean data flows, specs, and reliable software blueprints.",
      demoInput: "System Scope",
      demoSteps: [
        { label: "Entity Model", outcome: "Normalized ERD" },
        { label: "API Contract", outcome: "Validated endpoints" },
        { label: "Audit & Scale", outcome: "Reliable blueprint" },
      ],
      tools: ["UML / ERD", "API Specs", "Data Flows"],
      ctaLabel: "Discuss my system",
      ctaHref: "mailto:itsnaakhdan25@gmail.com?subject=System%20Analysis",
      details: [
        "Functional and non-functional requirements gathered into unambiguous specs.",
        "Entity-relationship diagrams, API contracts, and edge-case validation.",
        "Clear bridge between stakeholders and engineering teams during execution.",
      ],
    },
    {
      id: "business-process",
      icon: "workflow",
      title: "Business Process Analyst",
      subtitle: "Efficient workflows",
      headline: "Let routine operations flow.",
      description:
        "Map end-to-end workflows, remove bottlenecks, and align operations with practical digital solutions.",
      demoInput: "Current Process",
      demoSteps: [
        { label: "Map Swimlanes", outcome: "Spot manual handoffs" },
        { label: "Decision Rules", outcome: "Clear BPMN gateways" },
        { label: "Auto-Route", outcome: "Faster routine ops" },
      ],
      tools: ["BPMN", "Workflow Audit", "Automation"],
      ctaLabel: "Discuss my workflow",
      ctaHref: "mailto:itsnaakhdan25@gmail.com?subject=Business%20Process%20Analysis",
      details: [
        "End-to-end mapping to uncover manual handoffs, delays, and redundant steps.",
        "Practical process redesign that fits real team habits and operational constraints.",
        "Actionable automation opportunities prioritized by time and cost impact.",
      ],
    },
  ],
};

export const CONTACT_SECTION_CONTENT: ContactSectionContent = {
  headingPrefix: "Get in",
  headingAccent: "touch.",
  note: "Open for freelance projects, collaborations, and product roles.",
  lead: "Have a project in mind or want to discuss a system, product, or visual direction? Send a note anytime.",
  emailLabel: "Send an email",
  email: "itsnaakhdan25@gmail.com",
  emailHref: "mailto:itsnaakhdan25@gmail.com",
  channels: [
    {
      label: "Email",
      value: "itsnaakhdan25@gmail.com",
      href: "mailto:itsnaakhdan25@gmail.com",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/akhdan-fadhil",
      href: "https://www.linkedin.com/in/akhdan-fadhil/",
      external: true,
    },
    {
      label: "GitHub",
      value: "github.com/EsGoreng",
      href: "https://github.com/EsGoreng",
      external: true,
    },
  ],
};
