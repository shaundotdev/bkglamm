import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "@/hooks/revalidate";

// Each tab is one section of /about, in the order they appear on the page.
// Named tabs store data exactly like the groups they replaced (hero.*, mission.*, ...),
// so existing content is unchanged.
const AboutPage: GlobalConfig = {
  slug: "about-page",
  label: "About page",
  admin: {
    group: false, // listed by src/admin/SiteNav
    description: "Everything on the /about page. Tabs follow the page from top to bottom.",
    preview: () => "/about",
  },
  hooks: {
    // Refresh the pages that show this as soon as it is saved.
    // "/" too: the home page can show this as a section.
    afterChange: [revalidateGlobal("/about", "/")],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "hero",
          label: "1 · Hero",
          description: "Top of the page: eyebrow, headline and subtext on the left, image carousel on the right.",
          fields: [
            {
              name: "eyebrow",
              type: "text",
              label: "Eyebrow Text",
              defaultValue: "Our story",
              admin: {
                description: "Small uppercase label above the headline.",
              },
            },
            {
              name: "headline",
              type: "text",
              label: "Headline",
              required: true,
              defaultValue: "Beauty that sees you",
              admin: {
                description: "Large display headline. Keep under 6 words.",
              },
            },
            {
              name: "subtext",
              type: "textarea",
              label: "Subtext",
              defaultValue: "At bkglamm, beauty isn't about covering up — it's about showing up. Every client who walks through the door is met with the same thing: undivided attention, honest care, and hands that know what they're doing. No shortcuts. No settling. Just results that make you want to look in the mirror twice.",
              admin: { rows: 3 },
            },
            {
              name: "images",
              type: "upload",
              relationTo: "media",
              hasMany: true,
              label: "Images",
              admin: {
                description: "Portrait carousel to the right of the headline. It moves to the next image every 5 seconds; drag to reorder. Recommended: 1200×1500px portrait (4:5).",
              },
            },
            {
              // The single image this page had before the carousel. Only shown in
              // the admin while it still holds an image, and used on the page only
              // when Images is empty.
              name: "image",
              type: "upload",
              relationTo: "media",
              label: "Old single image",
              admin: {
                condition: (_, siblingData) => Boolean(siblingData?.image),
                description: "Replaced by Images above. Add this picture there if you want to keep it, then clear this field.",
              },
            },
          ],
        },
        {
          label: "2 · Stats",
          description: "The row of numbers between the two divider lines. Leave empty to hide the row.",
          fields: [
            {
              name: "stats",
              type: "array",
              label: "Stats / Numbers",
              maxRows: 4,
              admin: {
                description: "Numbers that tell your story — e.g. '100+ Clients', '2+ Years of experience'.",
                initCollapsed: true,
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "value",
                      type: "text",
                      label: "Value",
                      required: true,
                      admin: {
                        width: "40%",
                        description: 'e.g. "100+"',
                      },
                    },
                    {
                      name: "label",
                      type: "text",
                      label: "Label",
                      required: true,
                      admin: {
                        width: "60%",
                        description: 'e.g. "Clients"',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          name: "mission",
          label: "3 · Mission",
          description: "Section label, mission statement, then the value cards.",
          fields: [
            {
              name: "label",
              type: "text",
              label: "Section Label",
              defaultValue: "This is only the beginning",
            },
            {
              name: "statement",
              type: "textarea",
              label: "Mission Statement",
              defaultValue: "Every client served is a lesson. Every booking is practice for something larger. The vision goes beyond a single chair in a single room. bkglamm is doing what it's always done — making people feel exactly like themselves, beautifully so.",
              admin: { rows: 3 },
            },
            {
              name: "pillars",
              type: "array",
              label: "Value Pillars",
              maxRows: 4,
              admin: {
                description: "Three or four short value statements shown as cards.",
                initCollapsed: true,
              },
              fields: [
                {
                  name: "title",
                  type: "text",
                  label: "Title",
                  required: true,
                },
                {
                  name: "description",
                  type: "textarea",
                  label: "Description",
                  admin: { rows: 2 },
                },
              ],
            },
          ],
        },
        {
          name: "team",
          label: "4 · Team",
          description: "Optional. Leave members empty to hide this section.",
          fields: [
            {
              name: "label",
              type: "text",
              label: "Section Label",
              defaultValue: "The people behind it",
            },
            {
              name: "headline",
              type: "text",
              label: "Headline",
              defaultValue: "Meet the team",
            },
            {
              name: "members",
              type: "array",
              label: "Team Members",
              maxRows: 8,
              admin: { initCollapsed: true },
              fields: [
                {
                  name: "photo",
                  type: "upload",
                  relationTo: "media",
                  label: "Photo",
                },
                {
                  type: "row",
                  fields: [
                    {
                      name: "name",
                      type: "text",
                      label: "Name",
                      required: true,
                      admin: { width: "50%" },
                    },
                    {
                      name: "role",
                      type: "text",
                      label: "Role / Title",
                      admin: { width: "50%" },
                    },
                  ],
                },
                {
                  name: "bio",
                  type: "textarea",
                  label: "Short Bio",
                  admin: { rows: 2 },
                },
              ],
            },
          ],
        },
        {
          name: "cta",
          label: "5 · Bottom call to action",
          description: "The closing banner with a button, just above the footer.",
          fields: [
            {
              name: "headline",
              type: "text",
              label: "Headline",
              defaultValue: "Ready to become a bk babe?",
            },
            {
              name: "subtext",
              type: "text",
              label: "Subtext",
              defaultValue: "Select your look and book today.",
            },
            {
              type: "row",
              fields: [
                {
                  name: "buttonLabel",
                  type: "text",
                  label: "Button Label",
                  defaultValue: "Book now",
                  admin: { width: "50%" },
                },
                {
                  name: "buttonHref",
                  type: "text",
                  label: "Button URL",
                  defaultValue: "/shop",
                  admin: { width: "50%" },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export default AboutPage;
