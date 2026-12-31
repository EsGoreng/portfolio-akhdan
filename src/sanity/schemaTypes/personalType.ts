import { User } from "lucide-react";
import { defineArrayMember, defineField, defineType } from "sanity";

export const personalType = defineType({
  name: "personal",
  title: "Personal",
  type: "document",
  icon: User,
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "headline",
      title: "Headline / Short Intro",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "array",
      of: [defineArrayMember({ type: "text", rows: 3 })],
    }),
    defineField({
      name: "roles",
      title: "Roles",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "roleItem",
          fields: [
            defineField({
              name: "title",
              title: "Role Title",
              type: "string",
              description:
                'e.g. "Fullstack AI Assisted Developer" or "Art Director".',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "text",
              rows: 3,
              description:
                "Description displayed below this role in RoleSection.",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "title",
              subtitle: "description",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "cvFile",
      title: "CV (PDF)",
      type: "file",
      options: { accept: ".pdf" },
    }),
    defineField({
      name: "education",
      title: "Education",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "educationItem",
          fields: [
            defineField({
              name: "degree",
              title: "Degree / Program",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "institution",
              title: "Institution",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "period",
              title: "Period",
              type: "string",
              description: 'e.g. "2020 — 2024"',
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "text",
              rows: 2,
            }),
          ],
          preview: {
            select: {
              title: "degree",
              subtitle: "institution",
            },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "name",
    },
    prepare({ title }) {
      return {
        title: title || "Personal",
        subtitle: "Profile, Roles, CV & Education",
      };
    },
  },
});
