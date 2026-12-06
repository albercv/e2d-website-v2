/**
 * @jest-environment node
 *
 * Legal pages (legal, privacy, cookies, privacy/prospeccion) are noindex, so
 * the sitemap must not list them: it would contradict the robots meta.
 */
import { generateAISitemap } from "@/lib/sitemap-generator"

const LEGAL_PATHS = ["legal", "privacy", "cookies", "privacy/prospeccion"]

describe("sitemap: legal pages are excluded", () => {
  it("lists no legal URL in any locale", async () => {
    const urls = (await generateAISitemap()).map((e) => e.url)
    for (const locale of ["es", "en", "it"]) {
      for (const page of LEGAL_PATHS) {
        expect(urls).not.toContain(`https://evolve2digital.com/${locale}/${page}`)
      }
    }
  })
})
