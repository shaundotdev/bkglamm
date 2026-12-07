import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "@/hooks/revalidate";

// Tabs here are unnamed, so they only arrange the form: stored data is unchanged.
const HomepageHero: GlobalConfig = {
  slug: "homepage-hero",
  label: "Home page · Hero",
  admin: {
    group: false, // listed by src/admin/SiteNav
    description:
      "The full-screen section at the top of the home page. Fields are in the order they appear on screen, top to bottom.",
    preview: () => "/",
  },
  hooks: {
    // Refresh the pages that show this as soon as it is saved.
    afterChange: [revalidateGlobal("/")],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Text & buttons",
          description: "From top to bottom: headline, subtext, two buttons, then the scroll cue at the bottom edge.",
          fields: [
            {
              name: "headline",
              type: "text",
              label: "Headline",
              required: true,
              defaultValue: "bkglamm.",
              admin: { description: "Large display text. Keep under 5 words." },
            },
            {
              // Stored as "badge" (it used to be a pill above the headline).
              name: "badge",
              type: "text",
              label: "Subtext",
              admin: { description: "A short line under the headline. Leave blank to hide." },
            },
            {
              name: "primaryCta",
              type: "group",
              label: "Primary Button",
              admin: { description: "The filled button under the headline." },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", label: "Label", defaultValue: "Browse the catalog", admin: { width: "50%" } },
                    { name: "href",  type: "text", label: "URL",   defaultValue: "/shop",               admin: { width: "50%" } },
                  ],
                },
              ],
            },
            {
              name: "secondaryCta",
              type: "group",
              label: "Secondary Link",
              admin: { description: "The text link next to the button, shown with an arrow (→)." },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", label: "Label", defaultValue: "Learn more", admin: { width: "50%" } },
                    { name: "href",  type: "text", label: "URL",   defaultValue: "/about",     admin: { width: "50%" } },
                  ],
                },
              ],
            },
            {
              name: "scrollLabel",
              type: "text",
              label: "Scroll Cue Label",
              defaultValue: "Scroll",
              admin: { description: "Tiny label above the scroll line at the bottom of the hero. Leave blank to hide." },
            },
          ],
        },
        {
          label: "Background",
          description: "What fills the hero behind the text.",
          fields: [
            {
              name: "backgroundType",
              type: "select",
              label: "Background Type",
              required: true,
              defaultValue: "gradient",
              options: [
                { label: "Gradient (colour blobs)", value: "gradient" },
                { label: "Image",                   value: "image"    },
                { label: "Video",                   value: "video"    },
                { label: "Portrait split (3 clips)", value: "split"   },
              ],
              admin: {
                description: "Choose what fills the hero background. Upload your media below after selecting.",
              },
            },
            {
              name: "backgroundImage",
              type: "upload",
              relationTo: "media",
              label: "Background Image",
              admin: {
                condition: (_, siblingData) => siblingData?.backgroundType === "image",
              },
            },
            {
              name: "backgroundVideo",
              type: "upload",
              relationTo: "media",
              label: "Background Video",
              admin: {
                condition: (_, siblingData) => siblingData?.backgroundType === "video",
              },
            },
            {
              name: "splitClips",
              type: "array",
              label: "Portrait clips",
              labels: { singular: "Clip", plural: "Clips" },
              maxRows: 3,
              admin: {
                description:
                  "Three vertical clips side by side, left to right (phones show only the middle one). For a fast page: MP4, portrait (9:16), 720×1280 or smaller, 5–10 seconds, no sound, under about 4 MB each. Each clip shows a still from itself instantly while it loads (and instead of the clip on slow connections); the still is made automatically when the video is uploaded.",
                condition: (_, siblingData) => siblingData?.backgroundType === "split",
              },
              validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
                if (siblingData?.backgroundType !== "split") return true;
                const rows = Array.isArray(value) ? value.length : 0;
                return rows >= 1 || "Add at least one clip (three for the full split).";
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "video",
                      type: "upload",
                      relationTo: "media",
                      label: "Clip",
                      required: true,
                      filterOptions: { mimeType: { contains: "video" } },
                      admin: { width: "50%" },
                    },
                    {
                      name: "poster",
                      type: "upload",
                      relationTo: "media",
                      label: "Poster image",
                      filterOptions: { mimeType: { contains: "image" } },
                      admin: { width: "50%", description: "Optional. Leave empty to use the still saved with the video automatically." },
                    },
                  ],
                },
              ],
            },
            {
              name: "overlayOpacity",
              type: "select",
              label: "Dark Overlay Intensity",
              defaultValue: "medium",
              options: [
                { label: "Light  (20%)", value: "light"  },
                { label: "Medium (50%)", value: "medium" },
                { label: "Heavy  (75%)", value: "heavy"  },
              ],
              admin: {
                description: "Darkens the image, video or clips so the text stays readable.",
                condition: (_, siblingData) => ["image", "video", "split"].includes(siblingData?.backgroundType),
              },
            },
            {
              name: "gradientColors",
              type: "group",
              label: "Gradient Blob Colours",
              admin: {
                description: "Each colour is a soft blob in that corner of the hero.",
                condition: (_, siblingData) => siblingData?.backgroundType === "gradient",
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "topRight",    type: "text", label: "Top right",    defaultValue: "#C9962A", admin: { width: "25%" } },
                    { name: "bottomLeft",  type: "text", label: "Bottom left",  defaultValue: "#8D5524", admin: { width: "25%" } },
                    { name: "midLeft",     type: "text", label: "Mid left",     defaultValue: "#4A2912", admin: { width: "25%" } },
                    { name: "bottomRight", type: "text", label: "Bottom right", defaultValue: "#F5C842", admin: { width: "25%" } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export default HomepageHero;
