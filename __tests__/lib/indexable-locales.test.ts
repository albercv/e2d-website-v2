/** @jest-environment node */
import { INDEXABLE_LOCALES, isIndexableLocale, robotsForLocale } from "@/lib/seo/indexable-locales"
import { buildHreflangLanguages, toRegionalHreflangKeys } from "@/lib/seo/hreflang"

describe("indexable locales", () => {
  it("indexes es and en only", () => {
    expect([...INDEXABLE_LOCALES]).toEqual(["es", "en"])
    expect(isIndexableLocale("it")).toBe(false)
  })

  it("robotsForLocale: noindex for it, honours the page-level flag, always follows", () => {
    expect(robotsForLocale("es")).toEqual({ index: true, follow: true })
    expect(robotsForLocale("it")).toEqual({ index: false, follow: true })
    expect(robotsForLocale("es", false)).toEqual({ index: false, follow: true })
  })

  it("buildHreflangLanguages drops it and keeps x-default in Spanish", () => {
    expect(buildHreflangLanguages({ es: "/es", en: "/en", it: "/it" })).toEqual({
      "es-ES": "/es",
      "en-US": "/en",
      "x-default": "/es",
    })
  })

  it("toRegionalHreflangKeys drops it and keeps x-default", () => {
    expect(toRegionalHreflangKeys({ es: "/es", it: "/it", "x-default": "/es" })).toEqual({
      "es-ES": "/es",
      "x-default": "/es",
    })
  })
})

describe("page metadata robots per locale", () => {
  it("layout: it noindex, es/en index", async () => {
    const { generateMetadata } = await import("@/app/[locale]/layout")
    expect(generateMetadata({ params: { locale: "it" } }).robots).toEqual({ index: false, follow: true })
    expect(generateMetadata({ params: { locale: "es" } }).robots).toEqual({ index: true, follow: true })
    const languages = generateMetadata({ params: { locale: "es" } }).alternates?.languages as Record<string, string>
    expect(Object.keys(languages)).toEqual(["es-ES", "en-US", "x-default"])
  })

  it("blog index: it noindex, es index", async () => {
    const { generateMetadata } = await import("@/app/[locale]/blog/page")
    const it = await generateMetadata({ params: Promise.resolve({ locale: "it" }), searchParams: Promise.resolve({}) } as never)
    const es = await generateMetadata({ params: Promise.resolve({ locale: "es" }), searchParams: Promise.resolve({}) } as never)
    expect(it.robots).toEqual({ index: false, follow: true })
    expect(es.robots).toEqual({ index: true, follow: true })
  })
})
