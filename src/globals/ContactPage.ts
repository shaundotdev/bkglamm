import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "@/hooks/revalidate";

// Each tab is one part of /contact, in the order it appears on the page
// (left column top to bottom, then the right column).
const ContactPage: GlobalConfig = {
  slug: "contact-page",
  label: "Contact page",
  admin: {
    group: false, // listed by src/admin/SiteNav
    description: "Everything on the /contact page. Tabs follow the page from top to bottom.",
    preview: () => "/contact",
  },
  hooks: {
    // Refresh the pages that show this as soon as it is saved.
    afterChange: [revalidateGlobal("/contact")],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "header",
          label: "1 · Heading",
          description: "The large heading at the top of the page.",
          fields: [
            {
              name: "heading",
              type: "text",
              label: "Page Heading",
              defaultValue: "Get in Touch",
            },
          ],
        },
        {
          name: "details",
          label: "2 · Contact details",
          description:
            "The left-hand column. Any detail left blank is hidden from the page.",
          fields: [
            {
              name: "title",
              type: "text",
              label: "Section Title",
              defaultValue: "Contact Information",
            },
            {
              name: "intro",
              type: "textarea",
              label: "Intro Text",
              defaultValue:
                "Feel free to reach out to us through any of the channels below. We're here to help!",
              admin: { rows: 2 },
            },
            {
              type: "row",
              fields: [
                {
                  name: "email",
                  type: "email",
                  label: "Email",
                  admin: { width: "50%", description: "Shown as a link that opens an email." },
                },
                {
                  name: "phone",
                  type: "text",
                  label: "Phone",
                  admin: {
                    width: "50%",
                    description: 'Shown as written, e.g. "+267 71 234 567". Tapping it calls the number.',
                  },
                },
              ],
            },
            {
              name: "socials",
              type: "array",
              label: "Social Media",
              maxRows: 6,
              defaultValue: [
                { platform: "instagram", url: "https://www.instagram.com/bkglamm/" },
                { platform: "tiktok", url: "https://www.tiktok.com/@bkglamm" },
              ],
              admin: { description: "Shown as links under the phone number." },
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
                        { label: "Instagram", value: "instagram" },
                        { label: "TikTok", value: "tiktok" },
                        { label: "Facebook", value: "facebook" },
                        { label: "Twitter / X", value: "twitter" },
                        { label: "YouTube", value: "youtube" },
                        { label: "WhatsApp", value: "whatsapp" },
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
          name: "map",
          label: "3 · Map",
          description: "The map under the contact details.",
          fields: [
            {
              name: "location",
              type: "text",
              label: "Map Location",
              defaultValue: "Gaborone, Botswana",
              admin: {
                description:
                  "An address or place name, as you would type it into Google Maps. Leave blank to hide the map.",
              },
            },
          ],
        },
        {
          name: "form",
          label: "4 · Message form",
          description:
            "The right-hand column. The form needs a Web3Forms access key to send messages; without one, a WhatsApp button is shown instead.",
          fields: [
            {
              name: "title",
              type: "text",
              label: "Form Title",
              defaultValue: "Send us a Message",
            },
            {
              name: "web3formsAccessKey",
              type: "text",
              label: "Web3Forms Access Key",
              admin: {
                description:
                  "Get a free key at web3forms.com using the email address that should receive messages. This key is safe to show publicly; it can only send messages to that address.",
              },
            },
            {
              name: "emailSubject",
              type: "text",
              label: "Email Subject",
              defaultValue: "New message from the bkglamm website",
              admin: { description: "Subject line of the email you receive for each message." },
            },
            {
              type: "row",
              fields: [
                {
                  name: "successMessage",
                  type: "textarea",
                  label: "Message After Sending",
                  defaultValue:
                    "Thank you! Your message has been sent successfully. We'll get back to you soon.",
                  admin: { width: "50%", rows: 2 },
                },
                {
                  name: "errorMessage",
                  type: "textarea",
                  label: "Message If Sending Fails",
                  defaultValue:
                    "Oops! Something went wrong. Please try again later or contact us directly via email.",
                  admin: { width: "50%", rows: 2 },
                },
              ],
            },
            {
              name: "whatsappPrompt",
              type: "text",
              label: "WhatsApp Button Text",
              defaultValue: "Message us on WhatsApp",
              admin: {
                description:
                  'Shown instead of the form while no access key is set. Opens the number from "Book Now button".',
              },
            },
          ],
        },
      ],
    },
  ],
};

export default ContactPage;
