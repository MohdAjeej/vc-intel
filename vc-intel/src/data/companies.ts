export type CompanyStage = "Pre-Seed" | "Seed" | "Series A" | "Series B";

export type Company = {
  id: string;
  name: string;
  website: string;
  sector: string;
  subSector?: string;
  stage: CompanyStage;
  hq: string;
  geoFocus: string;
  lastRound: string;
  lastRoundDate: string;
  headcount: number;
  tags: string[];
  shortDescription: string;
  thesisFit: string;
};

export const COMPANIES: Company[] = [
  {
    id: "atlas-ml-observability",
    name: "Atlas Observability",
    website: "https://www.datadoghq.com",
    sector: "DevTools",
    subSector: "ML & Infra Observability",
    stage: "Series B",
    hq: "New York, US",
    geoFocus: "Global",
    lastRound: "Series B",
    lastRoundDate: "2024-11-02",
    headcount: 120,
    tags: ["observability", "mlops", "enterprise", "b2b", "saas"],
    shortDescription:
      "Full-stack observability platform built for ML teams running critical production workloads.",
    thesisFit: "Infra picks-and-shovels for AI-native companies.",
  },
  {
    id: "river-finance-os",
    name: "RiverOS",
    website: "https://stripe.com",
    sector: "Fintech",
    subSector: "Treasury & Payments",
    stage: "Series A",
    hq: "San Francisco, US",
    geoFocus: "US / EU",
    lastRound: "Series A",
    lastRoundDate: "2024-06-18",
    headcount: 65,
    tags: ["fintech", "payments", "treasury", "b2b", "api"],
    shortDescription:
      "Unified treasury and payments OS for mid-market and growth-stage companies.",
    thesisFit: "Infrastructure layer for global B2B money movement.",
  },
  {
    id: "lumen-climate-intelligence",
    name: "Lumen Climate Intelligence",
    website: "https://climate.nasa.gov",
    sector: "Climate",
    subSector: "Data & Intelligence",
    stage: "Seed",
    hq: "Berlin, DE",
    geoFocus: "EU",
    lastRound: "Seed",
    lastRoundDate: "2024-03-07",
    headcount: 22,
    tags: ["climate", "data", "b2g", "b2b", "sustainability"],
    shortDescription:
      "Climate risk data platform for insurers, banks, and public-sector buyers.",
    thesisFit: "Critical data infrastructure for climate transition.",
  },
  {
    id: "notion",
    name: "Notion",
    website: "https://www.notion.so",
    sector: "Productivity",
    subSector: "Knowledge & Collaboration",
    stage: "Series B",
    hq: "San Francisco, US",
    geoFocus: "Global",
    lastRound: "Series B",
    lastRoundDate: "2019-07-01",
    headcount: 500,
    tags: ["productivity", "knowledge", "b2b", "b2c", "collaboration"],
    shortDescription:
      "All-in-one workspace for notes, docs, tasks, and knowledge sharing.",
    thesisFit: "Horizontal productivity layer for knowledge workers.",
  },
  {
    id: "linear",
    name: "Linear",
    website: "https://linear.app",
    sector: "DevTools",
    subSector: "Product & Issue Tracking",
    stage: "Series B",
    hq: "Remote-first",
    geoFocus: "Global",
    lastRound: "Series B",
    lastRoundDate: "2021-10-01",
    headcount: 80,
    tags: ["devtools", "productivity", "b2b", "saas"],
    shortDescription:
      "Fast issue tracking and product management tool for modern software teams.",
    thesisFit: "Opinionated productivity tooling for high-leverage teams.",
  },
  {
    id: "figma",
    name: "Figma",
    website: "https://www.figma.com",
    sector: "Productivity",
    subSector: "Design & Collaboration",
    stage: "Series B",
    hq: "San Francisco, US",
    geoFocus: "Global",
    lastRound: "Series D",
    lastRoundDate: "2020-04-30",
    headcount: 1000,
    tags: ["design", "collaboration", "b2b", "saas"],
    shortDescription:
      "Collaborative design platform for teams building digital products.",
    thesisFit: "Cloud-native collaboration for design workflows.",
  },
  {
    id: "retool",
    name: "Retool",
    website: "https://retool.com",
    sector: "DevTools",
    subSector: "Internal Tooling",
    stage: "Series C",
    hq: "San Francisco, US",
    geoFocus: "Global",
    lastRound: "Series C",
    lastRoundDate: "2022-07-01",
    headcount: 400,
    tags: ["devtools", "internal-tools", "b2b", "saas"],
    shortDescription:
      "Platform for building internal tools fast with a visual editor and code.",
    thesisFit: "Developer-leverage tooling for operational workflows.",
  },
  {
    id: "hex",
    name: "Hex",
    website: "https://hex.tech",
    sector: "Data",
    subSector: "Analytics Workspace",
    stage: "Series B",
    hq: "San Francisco, US",
    geoFocus: "US / EU",
    lastRound: "Series B",
    lastRoundDate: "2023-01-15",
    headcount: 150,
    tags: ["data", "analytics", "b2b", "saas"],
    shortDescription:
      "Collaborative analytics workspace for data teams to build and share insights.",
    thesisFit: "Modern BI and analytics collaboration layer.",
  },
  {
    id: "clickup",
    name: "ClickUp",
    website: "https://clickup.com",
    sector: "Productivity",
    subSector: "Work Management",
    stage: "Series C",
    hq: "San Diego, US",
    geoFocus: "Global",
    lastRound: "Series C",
    lastRoundDate: "2021-10-01",
    headcount: 900,
    tags: ["productivity", "work-management", "b2b", "saas"],
    shortDescription:
      "All-in-one productivity platform for tasks, docs, goals, and chat.",
    thesisFit: "Consolidation of fragmented work management tools.",
  },
  {
    id: "webflow",
    name: "Webflow",
    website: "https://webflow.com",
    sector: "No-Code",
    subSector: "Web Publishing",
    stage: "Series C",
    hq: "San Francisco, US",
    geoFocus: "Global",
    lastRound: "Series C",
    lastRoundDate: "2021-03-15",
    headcount: 600,
    tags: ["no-code", "web", "b2b", "b2c", "saas"],
    shortDescription:
      "No-code web design and publishing platform for designers and marketers.",
    thesisFit: "Empowering non-developers to build production-grade web experiences.",
  },
];

