import type { GlobalConfig } from "payload";
import { EVERY_PAGE, revalidateGlobal } from "@/hooks/revalidate";

// Tabs follow the footer from left to right, then the bottom bar. They are unnamed,
// so they only arrange the form: stored data is unchanged.
const SiteFooter: GlobalConfig = {
  slug: "site-footer",
  label: "Footer",
  admin: {
    group: false, // listed by src/admin/SiteNav
    description: "The footer at the bottom of every page.",
    preview: () => "/",
  },
  hooks: {
    // Refresh the pages that show this as soon as it is saved.
    afterChange: [revalidateGlobal(EVERY_PAGE)],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Brand column",
          description: "The left of the footer: brand name and tagline. Social links appear at the end of the row of links.",
          fields: [
            {
              name: "brandName",
              type: "text",
              label: "Brand Name",
              defaultValue: "bkglamm",
              admin: { description: "Displayed in the top-left of the footer, and again in the copyright line of the bottom bar." },
            },
            {
              name: "tagline",
              type: "textarea",
              label: "Tagline",
              defaultValue: "get glamm'd up.",
              admin: {
                description: "Short sentence beneath the brand name. Keep under 120 characters.",
                rows: 2,
              },
            },
            {
              name: "socials",
              type: "array",
              label: "Social Links",
              maxRows: 6,
              admin: {
                description:
                  "Shown by name (Instagram, TikTok…) at the end of the row of links.",
                initCollapsed: true,
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "platform",
                      type: "select",
                      label: "Platform",
                      required: true,
                      options: [
                        { label: "Instagram",   value: "instagram" },
                        { label: "Twitter / X", value: "twitter"   },
                        { label: "Facebook",    value: "facebook"  },
                        { label: "TikTok",      value: "tiktok"    },
                        { label: "LinkedIn",    value: "linkedin"  },
                        { label: "YouTube",     value: "youtube"   },
                      ],
                      admin: { width: "40%" },
                    },
                    {
                      name: "url",
                      type: "text",
                      label: "Profile URL",
                      required: true,
                      admin: { width: "60%" },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Link columns",
          description: "Links shown in one row on the right. Leave empty to use the same links as the navbar.",
          fields: [
            {
              name: "columns",
              type: "array",
              label: "Link Columns",
              minRows: 1,
              maxRows: 4,
              admin: {
                description: "The links of every column are shown in one row, in order; column headings are not shown. Leave empty to use the navbar's links.",
                initCollapsed: true,
              },
              fields: [
                {
                  name: "heading",
                  type: "text",
                  label: "Column Heading",
                  required: true,
                },
                {
                  name: "links",
                  type: "array",
                  label: "Links",
                  minRows: 1,
                  maxRows: 8,
                  fields: [
                    {
                      type: "row",
                      fields: [
                        {
                          name: "label",
                          type: "text",
                          label: "Label",
                          required: true,
                          admin: { width: "50%" },
                        },
                        {
                          name: "href",
                          type: "text",
                          label: "URL",
                          required: true,
                          admin: { width: "50%" },
                        },
                      ],
                    },
                    {
                      name: "openInNewTab",
                      type: "checkbox",
                      label: "Open in new tab",
                      defaultValue: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Bottom bar",
          description: "The thin strip at the very bottom: © year, brand name, copyright text, and small links.",
          fields: [
            {
              name: "copyrightText",
              type: "text",
              label: "Copyright Text",
              defaultValue: "All rights reserved.",
              admin: {
                description:
                  'Shown beside the year and brand name. e.g. "All rights reserved."',
              },
            },
            {
              name: "bottomLinks",
              type: "array",
              label: "Bottom Bar Links",
              maxRows: 4,
              admin: {
                description: "Extra links such as Terms or Refund Policy, added after the main links in the same row.",
                initCollapsed: true,
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "label",
                      type: "text",
                      label: "Label",
                      required: true,
                      admin: { width: "50%" },
                    },
                    {
                      name: "href",
                      type: "text",
                      label: "URL",
                      required: true,
                      admin: { width: "50%" },
                    },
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

export default SiteFooter;
