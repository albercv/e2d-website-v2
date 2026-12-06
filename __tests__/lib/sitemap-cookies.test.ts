/** @jest-environment node */
import { generateAISitemap } from "@/lib/sitemap-generator"

it("sitemap excludes cookies pages (noindex)", async () => {
  const urls = (await generateAISitemap()).map((e) => e.url)
  for (const locale of ["es", "en", "it"]) {
    expect(urls).not.toContain(`https://evolve2digital.com/${locale}/cookies`)
  }
})
