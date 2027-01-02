import { Mail } from "lucide-react";
import { defineField, defineType } from "sanity";

export const contactType = defineType({
  name: "contact",
  title: "Contact",
  type: "document",
  icon: Mail,
  fields: [
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "linkedin",
      title: "LinkedIn",
      type: "url",
      description: 'e.g. "https://www.linkedin.com/in/akhdan-fadhil/"',
    }),
    defineField({
      name: "github",
      title: "GitHub",
      type: "url",
      description: 'e.g. "https://github.com/EsGoreng"',
    }),
    defineField({
      name: "instagram",
      title: "Instagram",
      type: "url",
      description: 'e.g. "https://www.instagram.com/username/"',
    }),
  ],
  preview: {
    select: {
      subtitle: "email",
    },
    prepare({ subtitle }) {
      return {
        title: "Contact",
        subtitle: subtitle || "Email, LinkedIn, GitHub & Instagram",
      };
    },
  },
});
