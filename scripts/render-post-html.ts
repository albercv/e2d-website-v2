/**
 * Prints the static HTML of one post's body, using the production code path:
 * getCompiledPost -> MDXRemote -> MDXComponents.
 *
 * The GFM test runs it in a child process because next-mdx-remote and the remark
 * plugins are pure ESM, which Jest cannot load.
 *
 * Usage: CONTENT_ROOT=<dir with content/> tsx scripts/render-post-html.ts <slug> [locale]
 */
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { getCompiledPost, type RuntimeLocale } from "../lib/blog/posts-runtime"
import { MDXComponents } from "../components/blog/mdx-components"

// tsconfig keeps JSX as "preserve" for Next, so tsx falls back to the classic
// runtime, which expects a global React inside the components.
Object.assign(globalThis, { React })

async function main(slug: string, locale: RuntimeLocale): Promise<void> {
  // A static import would become require(), which fails on this ESM-only package.
  const { MDXRemote } = await import("next-mdx-remote")
  const post = await getCompiledPost(slug, locale)
  if (!post) throw new Error(`render-post-html: no published post "${slug}" (${locale})`)
  const element = React.createElement(MDXRemote, { ...post.compiled, components: MDXComponents })
  process.stdout.write(renderToStaticMarkup(element))
}

main(process.argv[2], (process.argv[3] ?? "es") as RuntimeLocale).catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
