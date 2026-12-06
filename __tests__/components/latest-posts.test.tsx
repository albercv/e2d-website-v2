/** @jest-environment node */
import { renderToStaticMarkup } from "react-dom/server"

const post = (slug: string, date: string, over: Record<string, unknown> = {}) => ({
  slug,
  locale: "es",
  title: `Titulo ${slug}`,
  description: `Descripcion ${slug}`,
  date,
  published: true,
  url: `/es/blog/${slug}`,
  ...over,
})

jest.mock("@/lib/blog/posts-runtime", () => ({
  listPostsFromDisk: jest.fn(async () => [
    post("a", "2026-01-01"),
    post("b", "2026-03-01"),
    post("c", "2026-02-01"),
    post("d", "2026-04-01"),
    post("draft", "2026-05-01", { published: false }),
    post("en-post", "2026-06-01", { locale: "en", url: "/en/blog/en-post" }),
  ]),
}))

import { LatestPosts } from "@/components/blog/latest-posts"

describe("LatestPosts", () => {
  it("renders the 3 newest published posts of the locale plus the see-all link", async () => {
    const html = renderToStaticMarkup(await LatestPosts({ locale: "es" }))
    expect(html).toContain("Últimos artículos")
    expect(html).toContain('href="/es/blog/d"')
    expect(html).toContain('href="/es/blog/b"')
    expect(html).toContain('href="/es/blog/c"')
    expect(html).not.toContain("/es/blog/a")
    expect(html).not.toContain("draft")
    expect(html).not.toContain("en-post")
    expect(html).toContain('href="/es/blog"')
    expect(html).not.toContain("<img")
  })

  it("uses the locale's own strings", async () => {
    const html = renderToStaticMarkup(await LatestPosts({ locale: "en" }))
    expect(html).toContain("Latest articles")
    expect(html).toContain('href="/en/blog"')
  })

  it("renders nothing when the locale has no posts", async () => {
    expect(await LatestPosts({ locale: "it" })).toBeNull()
  })
})
