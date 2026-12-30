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
    { label: "Work", href: "#libraryShowcase" },
    { label: "About", href: "#content" },
  ],
  footerCaption: "Lorem ipsum · Dolor sit amet consectetur",
  footerBackToTopLabel: "Lorem ipsum dolor",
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
