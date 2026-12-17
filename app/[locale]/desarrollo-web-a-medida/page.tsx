import type { Metadata } from "next"
import { BreadcrumbSchema } from "@/components/seo/json-ld"
import { PageSchema } from "@/components/seo/page-schema"
import { PageContainer } from "@/components/pages/page-primitives"
import { PageContact } from "@/components/pages/page-contact"
import { SpanishOnlyPage, ensureSpanishLocale } from "@/components/pages/spanish-only-page"
import { WebHero, WebWhatIs } from "@/components/pages/web/web-hero"
import { WebCapabilities, WebWhenItPaysOff } from "@/components/pages/web/web-scope"
import { WebExamples } from "@/components/pages/web/web-examples"
import { WebCodeOwnership, WebPricing, WebRemote } from "@/components/pages/web/web-pricing"
import { SoftwareProcess } from "@/components/pages/software/software-process"
import { AREA_SERVED } from "@/lib/seo/entities"
import { pageBreadcrumb, servicePageNodes } from "@/lib/seo/page-nodes"
import { LatestPosts } from "@/components/blog/latest-posts"
import { spanishOnlyMetadata } from "@/lib/seo/static-pages"

const SLUG = "desarrollo-web-a-medida"
const NAME = "Desarrollo web a medida"
const TITLE = "Desarrollo web a medida para empresas | Evolve2Digital"
const DESCRIPTION =
  "Webs y aplicaciones web a medida: reservas, pagos, configuradores o varios idiomas. Precio y plazo cerrados por escrito y el código es tuyo."
const SERVICE_DESCRIPTION =
  "Diseño y desarrollo de webs y aplicaciones web a medida para empresas de toda España y del norte de Europa, en remoto: reservas, pagos, configuradores o varios idiomas."

const RELATED = [
  { href: "/es/desarrollo-software-madrid", text: "Desarrollo de software a medida" },
  { href: "/es/automatizacion-procesos-ia", text: "Automatización de procesos con IA" },
  { href: "/es/alberto-carrasco", text: "Quién soy: perfil de Alberto Carrasco" },
]

interface WebPageProps {
  params: Promise<{ locale: string }>
}

// ISR so the latest-posts block picks up new posts without a rebuild.
export const revalidate = 3600

export function generateMetadata(): Metadata {
  return spanishOnlyMetadata({ slug: SLUG, title: TITLE, description: DESCRIPTION })
}

export default async function WebDevelopmentPage({ params }: WebPageProps) {
  const { locale } = await params
  ensureSpanishLocale(locale)

  const nodes = servicePageNodes({
    slug: SLUG,
    name: NAME,
    description: SERVICE_DESCRIPTION,
    serviceType: "Desarrollo web a medida",
    areaServed: AREA_SERVED,
  })

  return (
    <SpanishOnlyPage slug={SLUG}>
      <PageSchema nodes={nodes} />
      <BreadcrumbSchema items={pageBreadcrumb(SLUG, NAME)} />
      <PageContainer>
        <WebHero />
        <WebWhatIs />
        <WebWhenItPaysOff />
        <WebCapabilities />
        <WebExamples />
        <SoftwareProcess />
        <WebPricing />
        <WebCodeOwnership />
        <WebRemote />
        <LatestPosts locale={locale} compact />
        <PageContact related={RELATED} />
      </PageContainer>
    </SpanishOnlyPage>
  )
}
