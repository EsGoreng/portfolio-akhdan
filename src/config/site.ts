import type { Metadata } from "next";

export const SITE_METADATA: Metadata = {
  title: "Lorem Ipsum",
  description:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
};

export const SITE_CHROME = {
  skipLink: "Lorem ipsum dolor sit amet",
  brandName: "Akhdan Fadhil",
  headerNav: [
    { label: "About", href: "#about" },
    { label: "Project", href: "#selectedProjects" },
    { label: "Offer", href: "#needs" },
    { label: "Contact", href: "#contact" },
  ],
  footerBackToTopLabel: "Back to top",
  footerBackToTopHref: "#hero",
} as const;

export const LOADING_CONFIG = {
  title: "Lorem ipsum dolor sit amet",
  initialLabel: "Consectetur adipiscing elit...",
  initialProgress: 0.06,
} as const;

export const ERROR_BANNER_CONFIG = {
  title: "Gagal memuat aset 3D lokal",
  descriptionPrefix: "Pastikan folder",
  assetsDir: "public/assets_3d/",
  descriptionMiddle: "dan",
  dracoDir: "public/draco/",
  descriptionSuffix:
    "tersedia agar WebGL dan GLTFLoader dapat membaca model dan tekstur.",
} as const;
