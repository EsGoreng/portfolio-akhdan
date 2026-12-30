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

export interface SelectedProjectsContent {
  title: string;
  items: readonly SelectedProjectItem[];
}

export interface LibraryShowcaseContent {
  ariaLabel: string;
  lines: readonly string[];
}

export interface ContentSectionData {
  heading: string;
  paragraphs: readonly string[];
  specTitle: string;
  specItems: ReadonlyArray<readonly [string, string]>;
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
      titleLines: ["Graphic", "Designer"],
      caption:
        "Crafting visual identities, typography systems, and editorial layouts with clarity, balance, and purposeful detail.",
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

export const SELECTED_PROJECTS_CONTENT: SelectedProjectsContent = {
  title: "Selected projects",
  items: [
    {
      number: "01",
      name: "Meridian Workspace",
      type: "(Web Application)",
      year: "2026",
      recognitions: ["End-to-End Build"],
      teamText: "Solo Project",
      agency: { name: "Personal Lab" },
      projectLink: { text: "Project link", url: "#selectedProjects" },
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
    {
      number: "02",
      name: "Karsa Editorial",
      type: "(Visual Identity)",
      year: "2025",
      recognitions: ["Brand System"],
      teamText: "Team of 2",
      agency: { name: "Freelance" },
      projectLink: { text: "Project link", url: "#selectedProjects" },
      rolesLabel: "Roles",
      roles: ["Graphic Designer", "Interactive Designer"],
      medias: [
        {
          label: "01 / Typography & Grid",
          caption: "Modular editorial hierarchy & publication system",
          imageUrl:
            "https://dummyimage.com/1200x700/ece5d8/122319&text=Karsa+01+-+Typography",
          placeholderBg: "linear-gradient(135deg, #ECE5D8 0%, #D9CFC0 52%, #B8AA95 100%)",
          placeholderInk: "#122319",
        },
        {
          label: "02 / Campaign Direction",
          caption: "Print-inspired digital storytelling & pacing",
          imageUrl:
            "https://dummyimage.com/1200x700/122319/faf6ef&text=Karsa+02+-+Campaign",
          placeholderBg: "linear-gradient(135deg, #122319 0%, #243C2E 58%, #4F6354 100%)",
          placeholderInk: "#FAF6EF",
        },
        {
          label: "03 / Component Library",
          caption: "Reusable design tokens across web and print",
          imageUrl:
            "https://dummyimage.com/1200x700/814320/faf6ef&text=Karsa+03+-+Components",
          placeholderBg: "linear-gradient(135deg, #814320 0%, #9E562C 55%, #C98B62 100%)",
          placeholderInk: "#FAF6EF",
        },
      ],
    },
    {
      number: "03",
      name: "Alur Operations",
      type: "(Business Process)",
      year: "2025",
      recognitions: ["Process Audit"],
      teamText: "Team of 3",
      agency: { name: "Client Project" },
      rolesLabel: "Roles",
      roles: ["Business Process Analyst", "System Analyst"],
      medias: [
        {
          label: "01 / Workflow Mapping",
          caption: "End-to-end operational bottleneck analysis",
          imageUrl:
            "https://dummyimage.com/1200x700/2b332c/faf6ef&text=Alur+01+-+Workflow",
          placeholderBg: "linear-gradient(135deg, #2B332C 0%, #4E5B4F 55%, #8C9681 100%)",
          placeholderInk: "#FAF6EF",
        },
        {
          label: "02 / Data Flow Spec",
          caption: "Structured handoffs between teams & services",
          imageUrl:
            "https://dummyimage.com/1200x700/f0e9dc/122319&text=Alur+02+-+Data+Flow",
          placeholderBg: "linear-gradient(135deg, #F0E9DC 0%, #DED3BF 55%, #BEB099 100%)",
          placeholderInk: "#122319",
        },
        {
          label: "03 / Rollout Metrics",
          caption: "Measurable cycle-time and handoff improvements",
          imageUrl:
            "https://dummyimage.com/1200x700/1f2b24/faf6ef&text=Alur+03+-+Metrics",
          placeholderBg: "linear-gradient(135deg, #1F2B24 0%, #3F4E42 58%, #9E562C 100%)",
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

export const CONTENT_SECTION_DATA: ContentSectionData = {
  heading: "Lorem ipsum dolor sit amet",
  paragraphs: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  ],
  specTitle: "Lorem Ipsum Dolor",
  specItems: [
    ["Lorem ipsum", "Dolor sit amet"],
    ["Consectetur", "Adipiscing elit"],
    ["Sed do eiusmod", "Tempor incididunt"],
    ["Ut labore", "Dolore magna aliqua"],
    ["Enim ad minim", "Veniam quis nostrud"],
    ["Exercitation", "Ullamco laboris"],
    ["Nisi ut aliquip", "Commodo consequat"],
  ],
};
