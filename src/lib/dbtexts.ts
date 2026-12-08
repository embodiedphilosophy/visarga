import { getPublished, listPublished } from "./drafts";

/** Slugs of texts published from uploads (empty when there is no database). */
export const publishedSlugs = async (): Promise<string[]> => (await listPublished()).map((p) => p.text_slug);
export { getPublished };
