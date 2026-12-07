import type { GlobalConfig } from "payload";
import { ALL_PRODUCT_PAGES, revalidateGlobal } from "@/hooks/revalidate";

const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Book Now button",
  admin: {
    group: false, // listed by src/admin/SiteNav
    description:
      "The WhatsApp number behind the Book Now button on every product page, the deposit hand-off after booking, and the WhatsApp card in the contact section.",
    preview: () => "/shop",
  },
  hooks: {
    // Refresh the pages that show this as soon as it is saved.
    afterChange: [revalidateGlobal(ALL_PRODUCT_PAGES, "/contact", "/")],
  },
  fields: [
    {
      name: "whatsappNumber",
      type: "text",
      label: "WhatsApp Number",
      required: true,
      defaultValue: "26771234567",
      admin: {
        description:
          "Include country code, no + or spaces. Botswana example: 26771234567 (267 = country code, then your number).",
      },
    },

    // Nothing on the site reads the fields below yet: page titles are written into
    // the code. Contact details live in the "Contact page" global.
    // The collapsible only arranges the form; stored data is unchanged.
    {
      type: "collapsible",
      label: "Not shown on the site yet",
      admin: {
        initCollapsed: true,
        description:
          "Page titles and descriptions are currently written into the code, so changing these has no effect on the site. Contact details are edited on the Contact page.",
      },
      fields: [
        {
          name: "siteTitle",
          type: "text",
          label: "Default Site Title",
          defaultValue: "bkglamm",
        },
        {
          name: "siteDescription",
          type: "textarea",
          label: "Default Meta Description",
          defaultValue: "get glamm'd up.",
          admin: { rows: 2 },
        },
      ],
    },
  ],
};

export default SiteSettings;
