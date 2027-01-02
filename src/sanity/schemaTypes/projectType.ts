import { FolderKanban } from "lucide-react";
import { defineArrayMember, defineField, defineType } from "sanity";

export const projectType = defineType({
  name: "project",
  title: "Project",
  type: "document",
  icon: FolderKanban,
  fields: [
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
      title: "Short Summary",
      type: "text",
      rows: 3,
      description:
        "Ringkasan singkat project yang tampil di bagian atas halaman detail project.",
    }),
    defineField({
      name: "content",
      title: "Project Story / Article (WYSIWYG)",
      type: "array",
      description:
        "Editor rich text untuk menulis detail, proses, tantangan, dan hasil project seperti artikel blog.",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Heading 2", value: "h2" },
            { title: "Heading 3", value: "h3" },
            { title: "Heading 4", value: "h4" },
            { title: "Quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullet", value: "bullet" },
            { title: "Numbered", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
              { title: "Underline", value: "underline" },
              { title: "Code", value: "code" },
              { title: "Strike", value: "strike-through" },
            ],
            annotations: [
              {
                name: "link",
                type: "object",
                title: "Link",
                fields: [
                  defineField({
                    name: "href",
                    type: "url",
                    title: "URL",
                    validation: (rule) =>
                      rule.uri({
                        allowRelative: true,
                        scheme: ["http", "https", "mailto"],
                      }),
                  }),
                  defineField({
                    name: "openInNewTab",
                    type: "boolean",
                    title: "Open in new tab",
                    initialValue: true,
                  }),
                ],
              },
            ],
          },
        }),
        defineArrayMember({
          type: "image",
          title: "Image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alt Text",
              type: "string",
            }),
            defineField({
              name: "caption",
              title: "Caption",
              type: "string",
            }),
          ],
        }),
        defineArrayMember({
          type: "object",
          name: "callout",
          title: "Callout / Highlight",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "string",
              description: 'e.g. "Key Takeaway", "Architecture Note"',
            }),
            defineField({
              name: "text",
              title: "Text",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "title",
              subtitle: "text",
            },
            prepare({ title, subtitle }) {
              return {
                title: title || "Callout",
                subtitle,
              };
            },
          },
        }),
        defineArrayMember({
          type: "object",
          name: "codeBlock",
          title: "Code Snippet",
          fields: [
            defineField({
              name: "filename",
              title: "Filename / Label",
              type: "string",
              description: 'e.g. "src/app/page.tsx"',
            }),
            defineField({
              name: "language",
              title: "Language",
              type: "string",
              description: 'e.g. "typescript", "sql", "bash"',
            }),
            defineField({
              name: "code",
              title: "Code",
              type: "text",
              rows: 8,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "filename",
              subtitle: "language",
            },
            prepare({ title, subtitle }) {
              return {
                title: title || "Code Snippet",
                subtitle: subtitle || "code",
              };
            },
          },
        }),
      ],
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
      title: "Newest First",
      name: "createdAtDesc",
      by: [{ field: "_createdAt", direction: "desc" }],
    },
    {
      title: "Year (Newest)",
      name: "yearDesc",
      by: [{ field: "year", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "name",
      year: "year",
      featured: "featured",
      media: "medias.0.image",
    },
    prepare({ title, year, featured, media }) {
      return {
        title: title || "Untitled Project",
        subtitle: `${featured ? "Selected" : "Archive"}${year ? ` · ${year}` : ""}`,
        media,
      };
    },
  },
});
