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
          description: "From top to bottom: badge, headline, two buttons, then the scroll cue at the bottom edge.",
          fields: [
            {
              name: "badge",
              type: "text",
              label: "Pill Badge Text",
              admin: { description: "Animated pill above the headline. Leave blank to hide." },
            },
            {
              name: "headline",
              type: "text",
              label: "Headline",
              required: true,
              defaultValue: "bkglamm.",
              admin: { description: "Large display text. Keep under 5 words." },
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
                description: "Darkens the image or video so the text stays readable.",
                condition: (_, siblingData) => siblingData?.backgroundType === "image" || siblingData?.backgroundType === "video",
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
