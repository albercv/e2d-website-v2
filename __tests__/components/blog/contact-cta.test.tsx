/** @jest-environment jsdom */
// Renders the `[contact]` marker the way a blog page does (expandMarkers → MDX
// compile → BlogPost → MDXRemote) against the real next-intl provider and the
// real message files. The global next-intl mock in jest.setup.js returns keys
// and a fixed `es` locale, so it cannot see untranslated copy.
import { execFileSync } from "child_process"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { NextIntlClientProvider } from "next-intl"

import { BlogPost } from "@/components/blog/blog-post"
import { expandMarkers } from "@/lib/blog/media-markers"
import type { CompiledPost } from "@/lib/blog/posts-runtime"
import en from "@/messages/en.json"
import es from "@/messages/es.json"
import itMessages from "@/messages/it.json"

jest.unmock("next-intl")
jest.mock("@/components/seo/json-ld", () => ({
  BlogPostSchema: () => null,
  BreadcrumbSchema: () => null,
}))

const LOCALES = [
  {
    locale: "es",
    messages: es,
    heading: "¿Hablamos de tu proyecto?",
    button: "Contactar",
    modalTitle: "Contacto",
    sendEmail: "Enviar por email",
  },
  {
    locale: "en",
    messages: en,
    heading: "Shall we talk about your project?",
    button: "Get in touch",
    modalTitle: "Contact",
    sendEmail: "Send by email",
  },
  {
    locale: "it",
    messages: itMessages,
    heading: "Parliamo del tuo progetto?",
    button: "Contattami",
    modalTitle: "Contatto",
    sendEmail: "Invia via email",
  },
]

// next-mdx-remote/serialize is pure ESM and stubbed globally for Jest, so the
// body is compiled in a plain Node process to get what production renders.
function compileMdx(source: string): CompiledPost["compiled"] {
  const script = `
    import { serialize } from "next-mdx-remote/serialize"
    process.stdout.write(JSON.stringify(await serialize(process.argv[1])))
  `
  const args = ["--input-type=module", "-e", script, source]
  return JSON.parse(execFileSync(process.execPath, args, { encoding: "utf8" }))
}

const compiled = compileMdx(expandMarkers("Body.\n\n[contact]\n", { version: 1, files: {} }, "cta-test"))

function renderPost(locale: string, messages: typeof es): void {
  const post = {
    locale,
    slug: "post",
    url: `/${locale}/blog/post`,
    title: "Post",
    date: "2026-05-01",
    author: "Guest",
    tags: [],
    readingTime: { minutes: 1 },
    compiled,
  } as unknown as CompiledPost

  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <BlogPost post={post} />
    </NextIntlClientProvider>,
  )
}

describe.each(LOCALES)("[contact] marker in a $locale post", (expected) => {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER

  beforeAll(() => {
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER = "34000000000"
  })

  afterAll(() => {
    if (whatsappNumber === undefined) delete process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
    else process.env.NEXT_PUBLIC_WHATSAPP_NUMBER = whatsappNumber
  })

  it("shows the call to action in the page language", () => {
    renderPost(expected.locale, expected.messages)

    expect(screen.getByText(expected.heading)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: expected.button })).toBeInTheDocument()
  })

  it("opens the contact modal in the page language", async () => {
    const user = userEvent.setup()
    renderPost(expected.locale, expected.messages)

    await user.click(screen.getByRole("button", { name: expected.button }))

    const dialog = await screen.findByRole("dialog")
    expect(within(dialog).getByRole("heading", { name: expected.modalTitle })).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: expected.sendEmail })).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: /whatsapp/i })).toBeInTheDocument()
  })
})
