/**
 * @jest-environment node
 */
import robots, { MCP_AI_AGENTS, NEXT_PUBLIC_ASSETS_ALLOW } from "../../app/robots"

describe("robots() metadata route", () => {
  const out = robots()
  const rules = Array.isArray(out.rules) ? out.rules : [out.rules]
  const byAgent = (agent: string) =>
    rules.find(r => {
      const ua = Array.isArray(r.userAgent) ? r.userAgent : [r.userAgent]
      return ua.includes(agent)
    })

  it("declares the canonical sitemap and host", () => {
    expect(out.sitemap).toBe("https://evolve2digital.com/sitemap.xml")
    expect(out.host).toBe("https://evolve2digital.com")
  })

  it("has an explicit Googlebot rule that allows the public site", () => {
    const r = byAgent("Googlebot")
    expect(r).toBeDefined()
    const allow = Array.isArray(r!.allow) ? r!.allow : [r!.allow]
    const disallow = Array.isArray(r!.disallow) ? r!.disallow : [r!.disallow ?? ""]
    expect(allow).toContain("/")
    expect(disallow).toEqual(expect.arrayContaining(["/api/", "/admin/"]))
    expect(disallow).not.toContain("/*.json$")
  })

  it("does not contain the ChatGPT-User contradiction (allow blog while disallow locale)", () => {
    const r = byAgent("ChatGPT-User")
    if (!r) return // it's allowed to drop the bot entirely
    // Las entradas de NEXT_PUBLIC_ASSETS_ALLOW son Allow intencionadamente más
    // específicos que `Disallow: /_next/`; robots-effective.test.ts demuestra
    // que ganan, así que no son una contradicción.
    const allow = (Array.isArray(r.allow) ? r.allow : [r.allow]).filter(
      a => !NEXT_PUBLIC_ASSETS_ALLOW.some(asset => asset === a)
    )
    const disallow = Array.isArray(r.disallow) ? r.disallow : [r.disallow ?? ""]
    const conflicts = allow.filter(a =>
      disallow.some(d => a && d && a.startsWith(d))
    )
    expect(conflicts).toEqual([])
  })

  it("includes Claude-User in MCP_AI_AGENTS (claude.ai connector calls /api/mcp as Claude-User)", () => {
    expect(MCP_AI_AGENTS).toContain("Claude-User")
  })

  it("does not block MCP/OAuth discovery for any MCP AI agent", () => {
    // Estos crawlers son los que respaldan los conectores MCP de Claude.ai
    // y ChatGPT. Bloquearles `/api/mcp`, `/sse` o los `.well-known/oauth-*`
    // rompe el re-discovery del manifest tras un reinicio del conector.
    const protectedPaths = [
      "/api/mcp",
      "/sse",
      "/.well-known/oauth-authorization-server",
      "/.well-known/oauth-protected-resource",
    ]
    for (const ua of MCP_AI_AGENTS) {
      const r = byAgent(ua)
      expect(r).toBeDefined()
      const disallow = Array.isArray(r!.disallow) ? r!.disallow : [r!.disallow ?? ""]
      // Una entrada de disallow bloquea un path protegido si éste empieza por ella.
      for (const p of protectedPaths) {
        const blocking = disallow.filter(d => d && p.startsWith(d))
        expect({ ua, p, blocking }).toEqual({ ua, p, blocking: [] })
      }
    }
  })

  it("allows MCP/OAuth discovery paths for any MCP AI agent", () => {
    const expected = [
      "/api/mcp",
      "/sse",
      "/.well-known/oauth-authorization-server",
      "/.well-known/oauth-protected-resource",
    ]
    for (const ua of MCP_AI_AGENTS) {
      const r = byAgent(ua)
      expect(r).toBeDefined()
      const allow = Array.isArray(r!.allow) ? r!.allow : [r!.allow]
      for (const p of expected) {
        expect(allow).toContain(p)
      }
    }
  })

  it("does not block JSON files generically", () => {
    const generic = byAgent("*")
    const disallow = Array.isArray(generic!.disallow)
      ? generic!.disallow
      : [generic!.disallow ?? ""]
    expect(disallow).not.toContain("/*.json$")
  })

  it("declares every documented AI crawler and assistant", () => {
    const documented = [
      "GPTBot", "OAI-SearchBot", "ChatGPT-User", "OAI-AdsBot",
      "ClaudeBot", "Claude-SearchBot", "Claude-User",
      "Google-Extended", "PerplexityBot", "Perplexity-User",
      "Meta-WebIndexer", "Meta-ExternalAgent", "Meta-ExternalFetcher",
      "MistralAI-Index", "MistralAI-User", "MistralAI-Training",
      "Applebot-Extended",
    ]
    for (const ua of documented) {
      const r = byAgent(ua)
      expect({ ua, defined: r !== undefined }).toEqual({ ua, defined: true })
      const allow = Array.isArray(r!.allow) ? r!.allow : [r!.allow]
      expect({ ua, allow }).toEqual({ ua, allow: expect.arrayContaining(["/"]) })
    }
  })

  it("includes /it/docs/ in allow for Bingbot and Google-Extended", () => {
    // /es/docs/ and /en/docs/ were present; /it/docs/ was missing — GSC showed
    // IT docs pages as crawl-starved (Discovered not indexed).
    for (const ua of ["Bingbot", "Google-Extended"]) {
      const r = byAgent(ua)
      expect(r).toBeDefined()
      const allow = Array.isArray(r!.allow) ? r!.allow : [r!.allow]
      expect(allow).toContain("/it/docs/")
    }
  })

  it("includes legal and privacy paths for all locales in Bingbot allow list", () => {
    const r = byAgent("Bingbot")
    expect(r).toBeDefined()
    const allow = Array.isArray(r!.allow) ? r!.allow : [r!.allow]
    for (const locale of ["es", "en", "it"]) {
      expect(allow).toContain(`/${locale}/legal/`)
      expect(allow).toContain(`/${locale}/privacy/`)
    }
  })
})
