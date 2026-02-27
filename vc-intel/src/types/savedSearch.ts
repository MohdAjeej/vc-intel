export type SavedSearchParams = {
  query?: string;
  sector?: string;
  stage?: string;
  sort?: string;
  dir?: "asc" | "desc";
};

export type SavedSearch = {
  id: string;
  name: string;
  createdAt: string;
  params: SavedSearchParams;
};

