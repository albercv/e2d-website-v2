/** @jest-environment node */
// Markdown tables in blog posts must come out as real <table> elements. The
// global Jest mock of serialize returns the source untouched, so the post is
// rendered in a child Node process that loads the real ESM compiler.
import { execFileSync } from "child_process"
import * as fs from "fs"
import * as os from "os"
import * as path from "path"

const POST = `---
slug: tabla
title: Con tabla
date: 2026-12-14
locale: es
---

| Proveedor | Precio | Notas |
|:---|:---:|---:|
| Anthropic | 0,1× | Con \`tools\` |
`

describe("blog posts — GitHub Flavored Markdown", () => {
  let tmp: string
  let html: string

  beforeAll(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gfm-"))
    const postsDir = path.join(tmp, "content", "posts")
    fs.mkdirSync(postsDir, { recursive: true })
    fs.writeFileSync(path.join(postsDir, "tabla.mdx"), POST)
    html = execFileSync(
      process.execPath,
      ["node_modules/tsx/dist/cli.mjs", "scripts/render-post-html.ts", "tabla"],
      {
        cwd: path.resolve(__dirname, "../.."),
        encoding: "utf-8",
        env: {
          ...process.env,
          CONTENT_ROOT: tmp,
          BLOG_POSTS_DIR: postsDir,
          MEDIA_UPLOADS_ROOT: path.join(tmp, "uploads"),
        },
      }
    )
  }, 60_000)

  afterAll(() => {
    fs.rmSync(tmp, { recursive: true, force: true })
  })

  it("compiles a pipe table into a <table> with header and body cells", () => {
    expect(html).toMatch(/<table[\s>]/)
    expect(html).toMatch(/<th[^>]*>Proveedor<\/th>/)
    expect(html).toMatch(/<td[^>]*>Anthropic<\/td>/)
    expect(html).not.toContain("|:---")
  })

  it("wraps the table in a horizontally scrollable container", () => {
    expect(html).toMatch(/<div class="[^"]*overflow-x-auto[^"]*"[^>]*><table/)
  })

  it("keeps the column alignment declared in the delimiter row", () => {
    expect(html).toMatch(/<th[^>]*style="text-align:center"[^>]*>Precio<\/th>/)
    expect(html).toMatch(/<th[^>]*style="text-align:right"[^>]*>Notas<\/th>/)
  })
})
