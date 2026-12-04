import type { StaticImageData } from "next/image";
import manvirPhoto from "@/public/team/manvir.jpg";
import ayanPhoto from "@/public/team/ayan.png";

export type Founder = {
  name: string;
  initials: string;
  /** Headshot. When missing, the card shows the initials instead. */
  photo?: StaticImageData;
  role: string;
  site: string;
  siteLabel: string;
  bio: string;
  focus: readonly string[];
};

export const team: readonly Founder[] = [
  {
    name: "Manvir Saini",
    initials: "MS",
    photo: manvirPhoto,
    role: "Co-founder · Risk & social engineering",
    site: "https://www.manvirsaini.website/",
    siteLabel: "manvirsaini.website",
    bio: "Cybersecurity Analytics & Operations at Penn State IST ’27. Tests the human side of security: social engineering, OSINT and risk assessment. At CAI he ran vishing engagements and built a security assessment checklist adopted as a core risk-evaluation tool.",
    focus: ["Risk assessment", "OSINT", "Business impact analysis"],
  },
  {
    name: "Ayan Khan",
    initials: "AK",
    photo: ayanPhoto,
    role: "Co-founder · Data & analytics",
    site: "https://ayank.org/",
    siteLabel: "ayank.org",
    bio: "Cyber Security and Analytics at Penn State. Interned at IBM helping client teams get their data ready for AI, and returns in 2027 as a Data Platforms Consultant. Previously network security at Auntim and outbound sales at ADP.",
    focus: ["Data platforms", "Network security", "Analytics"],
  },
];
