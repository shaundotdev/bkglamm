import type { GlobalConfig } from "payload";
import { EVERY_PAGE, revalidateGlobal } from "@/hooks/revalidate";
import { HOME_SECTIONS, HOME_SECTION_LABELS, NAV_LABELS, type HomeSection } from "./homeSections";

// A link either points to a section of the site (and the navbar works out the
// URL, see sectionHref) or to a custom URL.
const sectionField = {
  name: "section",
  type: "select" as const,
  label: "Section",
  options: HOME_SECTIONS.map((value) => ({
    value,
    label: value === "hero" ? "Home (top of the home page)" : HOME_SECTION_LABELS[value],
  })),
  admin: {
    width: "50%",
    description:
      "Links to this section on the home page, or to its own page if it isn't on the home page. Leave empty to enter a URL instead.",
  },
};

// The URL is only needed without a section. It stays required in the database,
// so a section link stores "#section" here (filled in by the hook below).
const hrefValidate = (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
  Boolean(siblingData?.section) || Boolean(value) || "Enter a URL or pick a section.";

const fillHref = <T extends { section?: string | null; href?: string | null; label?: string | null }>(row: T): T =>
  row?.section
    ? {
        ...row,
        href: `#${row.section}`,
        label: row.label || NAV_LABELS[row.section as HomeSection] || row.section,
      }
    : row;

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
    beforeChange: [
      ({ data }) => {
        if (Array.isArray(data.links)) data.links = data.links.map(fillHref);
        if (data.cta) data.cta = fillHref(data.cta);
        return data;
      },
    ],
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
      defaultValue: (["catalog", "booking", "about", "contact"] as const).map((section) => ({
        section,
        label: NAV_LABELS[section],
        href: `#${section}`,
      })),
      admin: {
        description: "Drag to reorder. Pick a section for each link, or leave Section empty to link to any URL.",
        initCollapsed: false,
      },
      fields: [
        {
          type: "row",
          fields: [
            sectionField,
            { name: "label", type: "text", label: "Label", required: true, admin: { width: "50%" } },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "href",
              type: "text",
              label: "URL",
              required: true,
              validate: hrefValidate,
              // Kept visible (not hidden by a condition) so the database column
              // stays required; with a section picked it is filled in on save.
              admin: {
                width: "50%",
                description: "Only used when Section is empty. e.g. /shop or https://example.com",
              },
            },
            {
              name: "openInNewTab",
              type: "checkbox",
              label: "Open in new tab",
              defaultValue: false,
              admin: { width: "50%", condition: (_, siblingData) => !siblingData?.section },
            },
          ],
        },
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
            { ...sectionField, defaultValue: "booking" },
            { name: "label", type: "text", label: "Button Label", defaultValue: "Book Now", admin: { width: "50%" } },
          ],
        },
        {
          name: "href",
          type: "text",
          label: "Button URL",
          defaultValue: "/shop",
          validate: hrefValidate,
          admin: { condition: (_, siblingData) => !siblingData?.section },
        },
      ],
    },
  ],
};

export default Navigation;
