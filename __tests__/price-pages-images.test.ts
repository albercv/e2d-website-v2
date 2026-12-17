/** @jest-environment node */
/**
 * The six price pages and the OpenAI Merchant feed must point at real, static
 * images. They used to point at route handlers that served an SVG under a .jpg
 * name (rejected by the Next image optimizer, so the pages showed a broken
 * image) and a 1x1 PNG, plus extra image URLs that returned 404.
 */
import * as fs from "fs"
import * as path from "path"
import { PRODUCTS } from "@/lib/merchant/products"

const ROOT = process.cwd()
const SITE = "https://evolve2digital.com"
const PRICE_PAGES = [
  "agente-ia-chatbot",
  "agente-ia-integraciones",
  "dashboard-agente-ia",
  "consultoria-proyecto-pequeno",
  "consultoria-proyecto-mediano",
  "consultoria-proyecto-grande",
]

function publicFile(urlPath: string): string {
  return path.join(ROOT, "public", urlPath)
}

/** Width and height from the first JPEG start-of-frame marker. */
function jpegSize(file: string): { width: number; height: number } {
  const buf = fs.readFileSync(file)
  expect(buf.subarray(0, 3)).toEqual(Buffer.from([0xff, 0xd8, 0xff]))
  let offset = 2
  while (offset < buf.length) {
    const marker = buf[offset + 1]
    const length = buf.readUInt16BE(offset + 2)
    const isStartOfFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)
    if (isStartOfFrame) {
      return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) }
    }
    offset += 2 + length
  }
  throw new Error(`no start-of-frame marker in ${file}`)
}

function expectRealImage(urlPath: string) {
  const file = publicFile(urlPath)
  expect(fs.existsSync(file)).toBe(true)
  expect(jpegSize(file)).toEqual({ width: 1200, height: 630 })
}

describe("price page images", () => {
  it("no route handler shadows the static images", () => {
    expect(fs.existsSync(path.join(ROOT, "app", "images"))).toBe(false)
  })

  it.each(PRICE_PAGES)("/es/servicios/%s uses a real 1200x630 JPEG", (slug) => {
    const source = fs.readFileSync(path.join(ROOT, "app", "es", "servicios", slug, "page.tsx"), "utf-8")
    const match = source.match(/src="(\/images\/[^"]+\.jpg)"/)
    expect(match).not.toBeNull()
    expectRealImage((match as RegExpMatchArray)[1])
  })
})

describe("OpenAI Merchant feed products", () => {
  it.each(PRODUCTS.map((p) => [p.id, p] as const))("%s links to an existing page and image", (_id, product) => {
    expect(product.link.startsWith(`${SITE}/es/servicios/`)).toBe(true)
    const slug = product.link.slice(`${SITE}/es/servicios/`.length)
    expect(PRICE_PAGES).toContain(slug)

    expect(product.image_link.startsWith(`${SITE}/images/`)).toBe(true)
    expectRealImage(product.image_link.slice(SITE.length))

    for (const extra of product.additional_image_link) {
      expect(extra.startsWith(`${SITE}/images/`)).toBe(true)
      expectRealImage(extra.slice(SITE.length))
    }
  })
})
