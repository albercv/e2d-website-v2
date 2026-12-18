import type { MetadataRoute } from "next"

const BASE_URL = "https://evolve2digital.com"

const COMMON_DISALLOW = [
  "/api/",
  "/admin/",
  "/_next/",
  "/private/",
]

// Variante para los conectores MCP (MCP_AI_AGENTS): no usamos el
// blanket `/api/` porque eso bloquearía `/api/mcp` (transporte MCP) y rompería
// el re-discovery tras un reinicio del conector. En su lugar listamos
// explícitamente los subpaths que sí queremos cerrar a estos crawlers.
const MCP_BOT_DISALLOW = [
  "/api/admin",
  "/api/cron",
  "/api/chat/",
  "/admin/",
  "/_next/",
  "/private/",
]

const PUBLIC_ALLOW = [
  "/",
  "/es/",
  "/en/",
  "/it/",
  "/es/blog/",
  "/en/blog/",
  "/it/blog/",
  "/es/docs/",
  "/en/docs/",
  "/it/docs/",
  "/es/legal/",
  "/en/legal/",
  "/it/legal/",
  "/es/privacy/",
  "/en/privacy/",
  "/it/privacy/",
  "/sitemap.xml",
  "/rss.xml",
  "/llms.txt",
  "/llms-full.txt",
]

// Endpoints que los conectores MCP/OAuth necesitan poder descubrir aunque
// `/api/` esté en COMMON_DISALLOW. Sin estos allow explícitos, ChatGPT/Claude
// crawlers que respetan robots no podrán re-resolver el manifest tras un
// reinicio del conector.
const MCP_DISCOVERY_ALLOW = [
  "/api/mcp",
  "/sse",
  "/.well-known/oauth-authorization-server",
  "/.well-known/oauth-protected-resource",
]

// Assets públicos de Next: el Allow más específico gana a `Disallow: /_next/` (coincidencia más larga), así CSS, JS e imágenes siguen rastreables y el resto de /_next/ sigue cerrado.
export const NEXT_PUBLIC_ASSETS_ALLOW = ["/_next/static/", "/_next/image"]

// Tokens revisados el 2026-12-18 en la documentación oficial de cada empresa.
// xAI (Grok) no publica ningún token: le aplica la regla `*`, que también deja leer el sitio público.

// OpenAI y Anthropic, además de buscar y citar, respaldan los conectores MCP de ChatGPT y Claude.ai
// (en los logs, quien llama a /api/mcp es Claude-User), así que necesitan ver el discovery MCP/OAuth.
export const MCP_AI_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
]

// Resto de buscadores y asistentes de IA: Gemini (Google-Extended), Perplexity, Meta AI,
// Mistral, Apple y la revisión de anuncios de ChatGPT (OAI-AdsBot).
export const AI_SEARCH_AGENTS = [
  "OAI-AdsBot",
  "Google-Extended",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-WebIndexer",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "MistralAI-Index",
  "MistralAI-User",
  "MistralAI-Training",
  "Applebot-Extended",
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", ...NEXT_PUBLIC_ASSETS_ALLOW],
        disallow: [...COMMON_DISALLOW, "/admin/login", "/admin/edit/*", "/admin/new"],
      },
      {
        userAgent: "Googlebot",
        allow: ["/", ...NEXT_PUBLIC_ASSETS_ALLOW],
        disallow: [...COMMON_DISALLOW],
      },
      {
        userAgent: "Bingbot",
        allow: [...PUBLIC_ALLOW, ...NEXT_PUBLIC_ASSETS_ALLOW],
        disallow: [...COMMON_DISALLOW, "/api/chat/*"],
      },
      {
        userAgent: MCP_AI_AGENTS,
        allow: [...PUBLIC_ALLOW, ...MCP_DISCOVERY_ALLOW, ...NEXT_PUBLIC_ASSETS_ALLOW],
        disallow: MCP_BOT_DISALLOW,
      },
      {
        userAgent: AI_SEARCH_AGENTS,
        allow: [...PUBLIC_ALLOW, ...NEXT_PUBLIC_ASSETS_ALLOW],
        disallow: [...COMMON_DISALLOW, "/api/chat/*"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  }
}
