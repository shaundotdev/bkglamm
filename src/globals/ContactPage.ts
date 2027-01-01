import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "@/hooks/revalidate";

// Each tab is one part of /contact, in the order it appears on the page
// (left column top to bottom, then the right column).
const ContactPage: GlobalConfig = {
  slug: "contact-page",
  label: "Contact page",
  admin: {
    group: false, // listed by src/admin/SiteNav
    description: "The contact section: a heading, then a card for each way to reach you. Tabs follow the section from top to bottom.",
    preview: () => "/contact",
  },
  hooks: {
    // Refresh the pages that show this as soon as it is saved.
    // "/" too: the home page can show this as a section.
    afterChange: [revalidateGlobal("/contact", "/")],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "header",
          label: "1 · Heading",
          description: "The large heading. Your social profiles show as round buttons beside it.",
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
            "Each detail you fill in becomes a card; blank ones are hidden. The WhatsApp card uses the number set under Appointments → WhatsApp number.",
          fields: [
            {
              name: "title",
              type: "text",
              label: "Small text above the heading",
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
              admin: { description: "Each becomes a card (showing the @handle from the URL) and a round button beside the heading." },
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
          label: "3 · Studio location",
          description: "Shown as the Studio card, which opens the place in Google Maps.",
          fields: [
            {
              name: "location",
              type: "text",
              label: "Studio location",
              defaultValue: "Gaborone, Botswana",
              admin: {
                description:
                  "An address or place name, as you would type it into Google Maps. Leave blank to hide the card.",
              },
            },
          ],
        },
        {
          name: "form",
          label: "4 · Message form",
          description:
            "An optional message form under the cards. It appears only once a Web3Forms access key is set.",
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
                hidden: true, // no longer shown: WhatsApp is a card now
              },
            },
          ],
        },
      ],
    },
  ],
};

export default ContactPage;
