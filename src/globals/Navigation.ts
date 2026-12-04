import type { GlobalConfig } from "payload";
import { EVERY_PAGE, revalidateGlobal } from "@/hooks/revalidate";

const Navigation: GlobalConfig = {
  slug: "navigation",
  label: "Navigation bar",
  admin: {
    group: false, // listed by src/admin/SiteNav
    description:
      "The bar across the top of every page: logo text on the left, menu links in the middle, button on the right.",
    preview: () => "/",
  },
  hooks: {
    // Refresh the pages that show this as soon as it is saved.
    afterChange: [revalidateGlobal(EVERY_PAGE)],
  },
  fields: [
    {
      name: "logo",
      type: "text",
      label: "Site Name / Logo Text",
      defaultValue: "bkglamm",
      admin: { description: "The brand name shown in the top-left of the navbar." },
    },
    {
      name: "links",
      type: "array",
      label: "Nav Links",
      minRows: 1,
      maxRows: 8,
      admin: { description: "Add, remove, or reorder navigation links. Drag to reorder.", initCollapsed: false },
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", type: "text", label: "Label", required: true, admin: { width: "50%" } },
            { name: "href",  type: "text", label: "URL",   required: true, admin: { width: "50%", description: "e.g. /shop or https://example.com" } },
          ],
        },
        { name: "openInNewTab", type: "checkbox", label: "Open in new tab", defaultValue: false },
      ],
    },
    {
      name: "cta",
      type: "group",
      label: "Call-to-Action Button",
      admin: { description: "The button shown on the right side of the navbar." },
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", type: "text", label: "Button Label", defaultValue: "Book Now", admin: { width: "50%" } },
            { name: "href",  type: "text", label: "Button URL",   defaultValue: "/shop",    admin: { width: "50%" } },
          ],
        },
      ],
    },
  ],
};

export default Navigation;