import type { SchemaTypeDefinition } from "sanity";
import { contactType } from "./contactType";
import { personalType } from "./personalType";
import { projectType } from "./projectType";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [projectType, personalType, contactType],
};
