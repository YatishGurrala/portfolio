import { ContactFormConfig, SocialLink } from "@/data/types";

export const socialLinks: SocialLink[] = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/yatish-g/",
  },
  {
    label: "GitHub",
    href: "https://github.com/YatishGurrala",
  },
  {
    label: "X",
    href: "",
  },
  {
    label: "Email",
    href: "",
  },
  {
    label: "Techbckp",
    href: "https://techbckp.com",
  },
];

export const contactFormConfig: ContactFormConfig = {
  // Activate each channel only after verifying mailbox / endpoint availability:
  // Example once Hostinger mailbox is live: emailLink: "mailto:hello@yatish.io"
  formspreeEndpoint: "",
  emailLink: "",
  calendlyLink: "",
  googleFormLink: "",
  placeholderNote: "",
};

