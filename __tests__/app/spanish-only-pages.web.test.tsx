/** @jest-environment jsdom */
import { render, screen } from "@testing-library/react"
import type { ReactElement } from "react"

const mockNotFound = jest.fn(() => {
  throw new Error("NEXT_NOT_FOUND")
})
jest.mock("next/navigation", () => ({
  notFound: () => mockNotFound(),
  usePathname: () => "/es/desarrollo-web-a-medida",
  useRouter: () => ({ push: jest.fn() }),
}))
jest.mock("@/components/contact/contact-modal", () => ({ ContactModal: () => null }))
// Async server component: React 18 test renderer cannot resolve it; covered in latest-posts.test.tsx.
jest.mock("@/components/blog/latest-posts", () => ({ LatestPosts: () => null }))

import WebPage, { generateMetadata } from "@/app/[locale]/desarrollo-web-a-medida/page"
import { AREA_SERVED } from "@/lib/seo/entities"
import { FERDY_POST_PATH } from "@/lib/showcase/projects"

type JsonNode = { "@type"?: string; [key: string]: unknown }
const url = "https://evolve2digital.com/es/desarrollo-web-a-medida"
const params = (locale: string) => Promise.resolve({ locale })
const renderPage = async () => render((await WebPage({ params: params("es") })) as ReactElement)

function readJsonLd(container: HTMLElement): JsonNode[] {
  const nodes: JsonNode[] = []
  container.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    const data = JSON.parse(script.textContent ?? "{}") as JsonNode & { "@graph"?: JsonNode[] }
    nodes.push(...(data["@graph"] ?? [data]))
  })
  return nodes
}

const hrefs = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("a[href]")).map((a) => a.getAttribute("href") ?? "")

beforeEach(() => mockNotFound.mockClear())

describe("/es/desarrollo-web-a-medida", () => {
  it("has the agreed title and description", () => {
    const meta = generateMetadata()
    expect(meta.title).toBe("Desarrollo web a medida para empresas | Evolve2Digital")
    expect(meta.description).toContain("Webs y aplicaciones web a medida")
    expect(meta.alternates?.canonical).toBe(url)
  })

  it.each(["en", "it"])("answers notFound() for the %s locale", async (locale) => {
    await expect(WebPage({ params: params(locale) })).rejects.toThrow("NEXT_NOT_FOUND")
  })

  it("renders the H1 of the spec", async () => {
    await renderPage()
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Diseño y desarrollo web a medida para empresas",
    )
  })

  it("renders every section heading", async () => {
    await renderPage()
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)
    expect(headings).toEqual([
      "Qué es una web a medida",
      "¿Web a medida o plantilla?",
      "Qué puede hacer tu web",
      "Ejemplos en producción",
      "Cómo trabajo",
      "¿Cuánto cuesta y cuánto tarda una web a medida?",
      "El código es tuyo",
      "En remoto, en español y en inglés",
      "Contacto",
    ])
  })

  it("reuses the five steps of the software process", async () => {
    await renderPage()
    for (const step of ["Análisis", "Propuesta escrita con alcance y presupuesto", "Desarrollo", "Despliegue", "Mantenimiento"]) {
      expect(screen.getByText(step)).toBeInTheDocument()
    }
  })

  it("links the four examples, the Ferdy case and the contact block, not the unpublished article", async () => {
    const { container } = await renderPage()
    const links = hrefs(container)
    for (const href of [
      "https://ferdycoachdesamor.com",
      "https://abyfoods.fi",
      "https://augustore.es",
      "https://archetypex.es",
      FERDY_POST_PATH,
      "/es#contact",
      "mailto:hello@evolve2digital.com",
      "/es/desarrollo-software-madrid",
      "/es/automatizacion-procesos-ia",
      "/es/alberto-carrasco",
    ]) {
      expect(links).toContain(href)
    }
    expect(links).not.toContain("/es/blog/ejemplos-de-software-a-medida-proyectos-en-produccion")
  })

  it("never says Madrid, online shops, apps, pyme or an em dash", async () => {
    const { container } = await renderPage()
    // Only <main>: the footer legitimately links the software page, labelled with Madrid.
    const text = container.querySelector("main")?.textContent ?? ""
    expect(text.length).toBeGreaterThan(500)
    expect(text).not.toMatch(/madrid/i)
    expect(text).not.toMatch(/tiendas? online|comercio electrónico|checkout/i)
    expect(text).not.toMatch(/\bpymes?\b/i)
    expect(text).not.toContain("—")
    expect(JSON.stringify(generateMetadata())).not.toMatch(/madrid/i)
    expect(JSON.stringify(readJsonLd(container))).not.toMatch(/madrid/i)
    expect(JSON.stringify(readJsonLd(container))).not.toContain("—")
  })

  it("publishes a Service of type Desarrollo web a medida for the whole area", async () => {
    const { container } = await renderPage()
    const nodes = readJsonLd(container)
    const service = nodes.find((n) => n["@type"] === "Service")
    expect(service).toMatchObject({ "@id": `${url}#service`, serviceType: "Desarrollo web a medida", url })
    expect(service?.areaServed).toEqual([...AREA_SERVED])
    expect(nodes.find((n) => n["@type"] === "WebPage")).toMatchObject({ dateModified: "2026-12-17" })
    expect(nodes.find((n) => n["@type"] === "BreadcrumbList")).toBeDefined()
  })
})
