import { listPostsFromDisk, type RuntimePost } from "./posts-runtime"

/**
 * Most recent published posts of a locale, newest first. Same source and
 * filter as the /[locale]/blog index, so both always agree.
 */
export async function getLatestPosts(locale: string, limit = 3): Promise<RuntimePost[]> {
  const all = await listPostsFromDisk()
  return all
    .filter((post) => post.locale === locale && post.published)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit)
}
