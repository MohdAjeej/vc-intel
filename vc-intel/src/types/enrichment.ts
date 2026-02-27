export type EnrichmentSource = {
  url: string;
  scrapedAt: string;
};

export type EnrichmentResult = {
  companyId: string;
  summary: string;
  whatTheyDo: string[];
  keywords: string[];
  signals: string[];
  sources: EnrichmentSource[];
};

