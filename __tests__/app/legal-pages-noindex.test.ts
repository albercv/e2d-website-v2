/** @jest-environment node */
// Legal pages stay crawlable (robots.txt allows them) but out of the index.
import { generateMetadata as legal } from "@/app/[locale]/legal/page"
import { generateMetadata as privacy } from "@/app/[locale]/privacy/page"
import { generateMetadata as cookies } from "@/app/[locale]/cookies/page"
import { generateMetadata as annex } from "@/app/[locale]/privacy/prospeccion/page"

const PAGES = { legal, privacy, cookies, annex }

describe.each(Object.entries(PAGES))("%s metadata", (_name, generateMetadata) => {
  it.each(["es", "en", "it"])("is noindex,follow in %s", async (locale) => {
    const meta = await generateMetadata({ params: Promise.resolve({ locale }) } as never)
    expect(meta.robots).toMatchObject({ index: false, follow: true })
  })
})
