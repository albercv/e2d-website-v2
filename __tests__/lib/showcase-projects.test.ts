import { OWN_PROJECTS } from "@/lib/showcase/projects"

describe("OWN_PROJECTS", () => {
  it("lists the six own projects in display order", () => {
    expect(OWN_PROJECTS.map((project) => project.id)).toEqual([
      "blog-from-claude",
      "site-assistant",
      "tsots",
      "odin",
      "neural-colosseum",
      "e2dprojects",
    ])
  })

  it("has six entries with unique ids", () => {
    const ids = OWN_PROJECTS.map((project) => project.id)
    expect(OWN_PROJECTS).toHaveLength(6)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("labels every entry as an own project, never as a client case", () => {
    for (const project of OWN_PROJECTS) {
      expect(project.evidence).toBe("own")
    }
  })

  it("only publishes https urls", () => {
    const urls = OWN_PROJECTS.flatMap((project) => (project.url ? [project.url] : []))
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) {
      expect(url).toMatch(/^https:\/\//)
    }
  })

  it("points every post link at the Spanish blog", () => {
    const postPaths = OWN_PROJECTS.flatMap((project) => (project.postPath ? [project.postPath] : []))
    expect(postPaths.length).toBeGreaterThan(0)
    for (const postPath of postPaths) {
      expect(postPath.startsWith("/es/blog/")).toBe(true)
    }
  })

  it("includes TSOTS, Odín and Neural Colosseum", () => {
    const ids = OWN_PROJECTS.map((project) => project.id)
    expect(ids).toEqual(expect.arrayContaining(["tsots", "odin", "neural-colosseum"]))
  })

  it("keeps Odín without a public url because the project is not public", () => {
    const odin = OWN_PROJECTS.find((project) => project.id === "odin")
    expect(odin?.url).toBeUndefined()
    expect(odin?.postPath).toBe("/es/blog/cerebro-digital-empresarial-que-es-el-proyecto-odin")
  })
})
