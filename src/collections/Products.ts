import type { CollectionConfig } from "payload";
import { revalidateCollection } from "@/hooks/revalidate";

// Home and Shop show the product grid; each product also has its own page.
const refreshPages = revalidateCollection(["/", "/shop"], (doc) =>
  doc?.slug ? [`/shop/${doc.slug}`] : [],
);

export const Products: CollectionConfig = {
  slug: "products",
  labels: {
    singular: "Product",
    plural:   "Products",
  },
  admin: {
    useAsTitle:    "name",
    defaultColumns: ["name", "category", "price", "status"],
    group:         false, // listed by src/admin/SiteNav
    description:   "Published products appear in the product grid on the home page and the Shop page, and each gets its own page at /shop/<slug>.",
    preview:       (doc) => (doc?.slug ? `/shop/${doc.slug}` : "/shop"),
    listSearchableFields: ["name", "description"],
    pagination: {
      defaultLimit: 20,
    },
  },
  access: {
    // Anyone can read published products on the frontend
    read: ({ req }) => {
      if (req.user) return true; // admins see everything
      return {
        status: { equals: "published" },
      };
    },
    create: ({ req }) => !!req.user,
    update: ({ req }) => !!req.user,
    delete: ({ req }) => !!req.user,
  },
  fields: [
    // ── Core identity ─────────────────────────────────────────
    {
      name: "name",
      type: "text",
      label: "Product Name",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      label: "URL Slug",
      required: true,
      unique: true,
      admin: {
        description: 'Auto-filled from name. e.g. "my-product" → /shop/my-product',
        position: "sidebar",
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            // Auto-generate slug from name if not set
            if (!value && data?.name) {
              return data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");
            }
            return value;
          },
        ],
      },
    },

    // ── Media ─────────────────────────────────────────────────
    {
      name: "images",
      type: "array",
      label: "Product Images",
      minRows: 1,
      maxRows: 8,
      admin: {
        description: "First image is shown in the catalog grid. Add more for the product detail page.",
      },
      fields: [
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          required: true,
        },
        {
          name: "alt",
          type: "text",
          label: "Alt text",
          admin: {
            description: "Describe the image for accessibility.",
          },
        },
      ],
    },

    // ── Pricing ───────────────────────────────────────────────
    {
      type: "row",
      fields: [
        {
          name: "price",
          type: "number",
          label: "Price (BWP)",
          required: true,
          min: 0,
          admin: {
            width: "50%",
            description: "Enter price in Pula (e.g. 250 = P250.00)",
          },
        },
        {
          name: "compareAtPrice",
          type: "number",
          label: "Compare-at Price (BWP)",
          min: 0,
          admin: {
            width: "50%",
            description: "Original price shown as strikethrough. Leave blank if no sale.",
          },
        },
      ],
    },

    // ── Category & Tags ───────────────────────────────────────
    {
      name: "category",
      type: "relationship",
      relationTo: "categories",
      label: "Category",
      required: true,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "tags",
      type: "array",
      label: "Tags",
      admin: {
        position: "sidebar",
        description: "Optional. Shown as small labels at the bottom of the product page (e.g. 'new', 'bridal').",
      },
      fields: [
        {
          name: "tag",
          type: "text",
        },
      ],
    },

    // ── Description ───────────────────────────────────────────
    {
      name: "description",
      type: "textarea",
      label: "Short Description",
      admin: {
        description: "Shown on the product card in the grid and under the price on the product page. Keep it under 120 characters.",
        rows: 3,
      },
    },

    // ── Inventory ─────────────────────────────────────────────
    {
      name: "stock",
      type: "number",
      label: "Stock Quantity",
      defaultValue: 0,
      min: 0,
      admin: {
        position: "sidebar",
        description: "Shown on the product page as “N in stock”. Set to 0 to show “Out of stock”.",
      },
    },

    // ── Flags ─────────────────────────────────────────────────
    {
      name: "featured",
      type: "checkbox",
      label: "Featured Product",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description: "Shown first in the product grid, with a Featured badge on the card and product page.",
      },
    },

    // ── Status ────────────────────────────────────────────────
    {
      name: "status",
      type: "select",
      label: "Status",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Draft",     value: "draft" },
        { label: "Published", value: "published" },
        { label: "Archived",  value: "archived" },
      ],
      admin: {
        position: "sidebar",
        description: "Only 'Published' products appear on the frontend.",
      },
    },
  ],

  hooks: {
    ...refreshPages,
    beforeChange: [
      ({ data }) => {
        // Auto-generate slug if still missing at save time
        if (!data.slug && data.name) {
          data.slug = data.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
        }
        return data;
      },
    ],
  },

  timestamps: true,
};