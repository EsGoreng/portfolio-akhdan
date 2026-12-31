import { FolderKanban, Mail, User } from "lucide-react";
import type { StructureResolver } from "sanity/structure";

const SINGLETON_TYPES = new Set(["personal", "contact"]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Portfolio CMS")
    .items([
      S.listItem()
        .title("Personal")
        .id("personal")
        .icon(User)
        .child(
          S.document()
            .schemaType("personal")
            .documentId("personal")
            .title("Personal")
        ),
      S.listItem()
        .title("Contact")
        .id("contact")
        .icon(Mail)
        .child(
          S.document()
            .schemaType("contact")
            .documentId("contact")
            .title("Contact")
        ),
      S.divider(),
      S.documentTypeListItem("project").title("Projects").icon(FolderKanban),
      ...S.documentTypeListItems().filter((item) => {
        const id = item.getId();
        return id ? !SINGLETON_TYPES.has(id) && id !== "project" : true;
      }),
    ]);
