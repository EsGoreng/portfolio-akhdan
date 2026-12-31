import { Mail } from "lucide-react";
import { defineArrayMember, defineField, defineType } from "sanity";

export const contactType = defineType({
  name: "contact",
  title: "Contact",
  type: "document",
  icon: Mail,
  fields: [
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "socials",
      title: "Social Links",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({
              name: "platform",
              title: "Platform",
              type: "string",
              description: 'e.g. "LinkedIn", "GitHub"',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "handle",
              title: "Handle / Display Text",
              type: "string",
              description: 'e.g. "linkedin.com/in/akhdan-fadhil"',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "URL",
              type: "url",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "platform",
              subtitle: "handle",
            },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      subtitle: "email",
    },
    prepare({ subtitle }) {
      return {
        title: "Contact",
        subtitle: subtitle || "Email & Social Links",
      };
    },
  },
});
