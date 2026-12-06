/**
 * @jest-environment node
 *
 * Posts without a cover must point to an image that exists in public/
 * (the old fallback /og-image.png returned 404).
 */
import * as fs from "fs"
import * as path from "path"
import { JsonLdGenerator, defaultJsonLdConfig } from "@/lib/json-ld-generator"

const generator = new JsonLdGenerator(defaultJsonLdConfig)
const basePost = {
  title: "t",
  description: "d",
  author: "a",
  datePublished: "2026-01-01",
  url: "/es/blog/x",
  locale: "es",
}

describe("BlogPosting fallback image", () => {
  it("uses /og-head.jpg when the post has no cover, and the file exists", () => {
    const schema = generator.generateBlogPostSchema(basePost) as { image: string }
    expect(schema.image).toBe(`${defaultJsonLdConfig.baseUrl}/og-head.jpg`)
    expect(fs.existsSync(path.join(process.cwd(), "public", "og-head.jpg"))).toBe(true)
  })

  it("keeps the post cover when present", () => {
    const schema = generator.generateBlogPostSchema({ ...basePost, image: "/c.jpg" }) as { image: string }
    expect(schema.image).toBe(`${defaultJsonLdConfig.baseUrl}/c.jpg`)
  })
})
