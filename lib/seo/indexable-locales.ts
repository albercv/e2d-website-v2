// Single source of truth for which locales search engines may index.
//
// Italian is kept rendering (routing, language switcher and next-intl are
// untouched) but is out of the index until it has enough translated content.
// To bring it back, add "it" to INDEXABLE_LOCALES: robots, hreflang and the
// sitemap all read from here.

export const INDEXABLE_LOCALES = ["es", "en"] as const

export function isIndexableLocale(locale: string): boolean {
  return (INDEXABLE_LOCALES as readonly string[]).includes(locale)
}

/**
 * Robots meta for a page under `/[locale]`. `follow` stays true on noindex
 * pages so crawlers still discover the indexable alternates through links.
 * Pages that are noindex for their own reasons (legal, docs) must not use
 * this: they stay noindex even when a locale becomes indexable.
 */
export function robotsForLocale(
  locale: string,
  indexable: boolean = true
): { index: boolean; follow: boolean } {
  return { index: indexable && isIndexableLocale(locale), follow: true }
}
