export type PostSummary = {
  title: string;
  slug: string;
  date: string;
  summary: string;
  tags: string[];
  category: string;
  coverImage?: string;
  readingTime?: string;
};

export type Post = PostSummary & {
  contentHtml: string;
  updatedAt?: string;
};

export type TaxonomyItem = {
  name: string;
  count: number;
};
