import type { GlobalConfig } from "payload";
import { revalidateTag } from "next/cache";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  access: {
    read: () => true,
    update: ({ req: { user } }) => !!user,
  },
  hooks: {
    afterChange: [
      () => {
        try {
          revalidateTag("settings", { expire: 0 });
        } catch (err) {
          console.warn("revalidateTag('settings') failed:", err);
        }
      },
    ],
  },
  fields: [
    {
      name: "heroHeadline",
      type: "text",
      label: "Now line",
      admin: { description: "One public-safe thing Omar is doing now, shown on the homepage. Kept current by AXON (Monday check); written by the omar-site agent." },
    },
    {
      name: "heroTagline",
      type: "text",
      label: "Now line updated",
      admin: { description: "Date the Now line was last set, as YYYY-MM-DD. Shown under the line." },
    },
    {
      name: "heroBackground",
      type: "upload",
      relationTo: "media",
      label: "Hero Background",
    },
    {
      name: "aboutBio",
      type: "richText",
      label: "About Bio",
    },
    {
      name: "aboutPhoto",
      type: "upload",
      relationTo: "media",
      label: "About Photo",
    },
    {
      name: "profilePhoto",
      type: "upload",
      relationTo: "media",
      label: "Profile Photo",
    },
    {
      name: "socialLinks",
      type: "array",
      fields: [
        {
          name: "platform",
          type: "select",
          required: true,
          options: [
            { label: "LinkedIn", value: "LinkedIn" },
            { label: "Instagram", value: "Instagram" },
            { label: "X", value: "X" },
            { label: "YouTube", value: "YouTube" },
            { label: "GitHub", value: "GitHub" },
            { label: "Behance", value: "Behance" },
          ],
        },
        {
          name: "url",
          type: "text",
          required: true,
          validate: (value: string | null | undefined) => {
            if (!value) return true;
            try { new URL(value); return true; } catch { return 'Please enter a valid URL'; }
          },
        },
      ],
    },
  ],
};
