export interface HeroContent {
  ariaLabel: string;
  headlineLines: readonly string[];
  scrollCue: string;
}

export interface EditorialBridgeContent {
  locationLabel: string;
  titleLines: readonly string[];
  caption: string;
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
  ariaLabel: "Lorem ipsum dolor sit amet",
  headlineLines: ["Driven by detail.", "Obsessed with", "seamless motion."],
  scrollCue: "Scroll down",
};

export const EDITORIAL_BRIDGE_CONTENT: EditorialBridgeContent = {
  locationLabel: "Based in Indonesia",
  titleLines: ["Fullstack", "AI Assisted", "Developer"],
  caption:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco.",
};

export const LIBRARY_SHOWCASE_CONTENT: LibraryShowcaseContent = {
  ariaLabel: "Lorem ipsum dolor sit amet",
  lines: ["Focus on", "innovation and", "user-centered", "design."],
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
