"use client";

import { createElement, Suspense } from "react";
import { visionTool } from "@sanity/vision";
import { defineConfig, type FieldProps } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schema } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";

function SuspenseField(props: FieldProps) {
  return createElement(
    Suspense,
    {
      fallback: createElement("div", {
        style: { minHeight: 68 },
        "aria-busy": "true",
      }),
    },
    props.renderDefault(props)
  );
}

export default defineConfig({
  basePath: "/studio",
  projectId: projectId || "placeholder",
  dataset,
  schema,
  form: {
    components: {
      field: SuspenseField,
    },
  },
  plugins: [
    structureTool({ structure }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
