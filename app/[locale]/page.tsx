import { HeroSection } from "@/components/sections/hero-section"
import { ServicesSection } from "@/components/sections/services-section"
import { ContactSection } from "@/components/sections/contact-section"
import { Footer } from "@/components/layout/footer"
import { Navigation } from "@/components/layout/navigation"
import { Suspense } from "react"
import { ProjectsSectionLazy, AboutSectionLazy, AdaptSectionLazy, FaqSectionLazy } from "@/components/performance/lazy-components"
import { LatestPosts } from "@/components/blog/latest-posts"
import { ChatPanel } from "@/components/chat/chat-panel"

// ISR: new posts show up within an hour without a rebuild (posts are read from
// disk at runtime). Never force-dynamic here: the home is prerendered on purpose.
export const revalidate = 3600

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        {/* Hero + Services sin fondo 3D ni ColorBends */}
        <HeroSection />
        <ServicesSection />

        {/* El resto de secciones fuera del wrapper para que no compartan el mismo fondo */}
        <Suspense fallback={<div className="py-24 bg-muted/30 animate-pulse" />}>
          <ProjectsSectionLazy />
        </Suspense>
        <Suspense fallback={<div className="py-28 bg-[#050a0f] animate-pulse" />}>
          <FaqSectionLazy />
        </Suspense>
        <Suspense fallback={<div className="py-24 bg-background animate-pulse" />}>
          <AboutSectionLazy />
        </Suspense>
        <Suspense fallback={<div className="py-24 bg-muted/30 animate-pulse" />}>
          <AdaptSectionLazy />
        </Suspense>

        <LatestPosts locale={locale} />

        {/* Destino del ContactAction del JSON-LD (#contact): sin lazy para que el id esté en el HTML del servidor */}
        <ContactSection />
      </main>
      <Footer />
      <ChatPanel />
    </div>
  )
}
