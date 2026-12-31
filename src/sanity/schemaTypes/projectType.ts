import { FolderKanban } from "lucide-react";
import { defineArrayMember, defineField, defineType } from "sanity";

export const projectType = defineType({
  name: "project",
  title: "Project",
  type: "document",
  icon: FolderKanban,
  fields: [
    defineField({
      name: "order",
      title: "Order",
      type: "number",
      initialValue: 1,
    }),
    defineField({
      name: "number",
      title: "Number",
      type: "string",
      description: 'e.g. "01", "02"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "featured",
      title: "Featured Project",
      type: "boolean",
      initialValue: true,
      description:
        "Checked projects appear in Selected Projects; unchecked projects appear in Project Archive.",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      description: 'e.g. "Web Application", "Brand Identity", "System Design"',
    }),
    defineField({
      name: "year",
      title: "Year",
      type: "string",
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      description: "Optional location or context shown in Project Archive.",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "roles",
      title: "Roles",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "team",
      title: "Team",
      type: "string",
      description: 'e.g. "Solo Project" or "3 Engineers"',
    }),
    defineField({
      name: "client",
      title: "Client / Organization",
      type: "object",
      fields: [
        defineField({ name: "name", title: "Name", type: "string" }),
        defineField({ name: "url", title: "URL", type: "url" }),
      ],
    }),
    defineField({
      name: "recognitions",
      title: "Recognitions",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "url",
      title: "Project URL",
      type: "url",
    }),
    defineField({
      name: "medias",
      title: "Media",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "projectMedia",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "caption",
              title: "Caption",
              type: "string",
            }),
            defineField({
              name: "image",
              title: "Image",
              type: "image",
              options: { hotspot: true },
              fields: [
                defineField({
                  name: "alt",
                  title: "Alt Text",
                  type: "string",
                }),
              ],
            }),
          ],
          preview: {
            select: {
              title: "title",
              subtitle: "caption",
              media: "image",
            },
          },
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: "Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "name",
      number: "number",
      year: "year",
      featured: "featured",
      media: "medias.0.image",
    },
    prepare({ title, number, year, featured, media }) {
      return {
        title: number ? `${number} — ${title}` : title,
        subtitle: `${featured ? "Selected" : "Archive"}${year ? ` · ${year}` : ""}`,
        media,
      };
    },
  },
});
