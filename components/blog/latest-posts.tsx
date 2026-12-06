import Link from "next/link"
import { getLatestPosts } from "@/lib/blog/latest-posts"

interface LatestPostsProps {
  locale: string
  /** One column and tighter spacing, for narrow containers (service landings). */
  compact?: boolean
}

interface LatestPostsMessages {
  title: string
  seeAll: string
}

const DATE_LOCALES: Record<string, string> = { es: "es-ES", en: "en-US", it: "it-IT" }

// Plain server component: no client JS and no images, so the home's tuned
// performance budget is untouched. Messages are read straight from the JSON
// because next-intl's server API would opt the static page into dynamic.
async function loadMessages(locale: string): Promise<LatestPostsMessages> {
  const file = ["es", "en", "it"].includes(locale) ? locale : "es"
  return (await import(`@/messages/${file}.json`)).default.latestPosts
}

function formatDate(date: string, locale: string): string {
  return new Date(date).toLocaleDateString(DATE_LOCALES[locale] ?? "es-ES", {
    dateStyle: "long",
    timeZone: "UTC",
  })
}

export async function LatestPosts({ locale, compact = false }: LatestPostsProps) {
  const posts = await getLatestPosts(locale)
  if (posts.length === 0) return null
  const t = await loadMessages(locale)

  return (
    <section
      aria-labelledby="latest-posts-title"
      className={compact ? "mb-12" : "bg-background py-16 sm:py-20"}
    >
      <div className={compact ? "" : "container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"}>
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="latest-posts-title" className="text-2xl font-semibold text-foreground sm:text-3xl">
            {t.title}
          </h2>
          <Link href={`/${locale}/blog`} className="text-[#05b4ba] underline-offset-4 hover:underline">
            {t.seeAll}
          </Link>
        </div>
        <ul className={compact ? "space-y-4" : "grid gap-6 md:grid-cols-3"}>
          {posts.map((post) => (
            <li key={post.url} className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-[#05b4ba]/50">
              <time dateTime={post.date} className="text-sm text-muted-foreground">
                {formatDate(post.date, locale)}
              </time>
              <h3 className="mt-2 text-lg font-semibold text-foreground">
                <Link href={post.url} className="hover:text-[#05b4ba]">
                  {post.title}
                </Link>
              </h3>
              <p className="mt-2 line-clamp-3 text-muted-foreground">{post.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
