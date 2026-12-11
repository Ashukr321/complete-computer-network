export const SITE = {
  name: "Computer Networks Interview Prep",
  shortName: "CN Prep",
  description:
    "Interview-ready computer networks notes: OSI layers, TCP/IP, routing, DNS, HTTP, security — each topic with diagrams and basic to advanced Q&A.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  accent: "#0ea5e9",
  keywords: ["computer networks", "networking interview questions", "OSI model", "TCP/IP", "DNS", "HTTP", "routing", "subnetting", "network security"],
};

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
