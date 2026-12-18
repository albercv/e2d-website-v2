import { CardGrid, PageSection, Paragraph, TextLink } from "../page-primitives"
import { ProjectCard } from "../project-card"
import { ABY_FOODS, ARCHETYPEX, AUGUST_COLLECTION, FERDY, type ShowcaseProject } from "@/lib/showcase/projects"

// Texts specific to this page: the shared `summary` of each project is used by
// the software page and stresses other aspects.
const EXAMPLES: ReadonlyArray<{ project: ShowcaseProject; summary: string }> = [
  {
    project: FERDY,
    summary:
      "Web de un coach con una página por programa, reserva y pago con Stripe, venta de ebooks con entrega por correo y edición de contenidos sin programador. Se entregó en un mes.",
  },
  {
    project: ABY_FOODS,
    summary:
      "Web de un obrador finlandés en finés, sueco e inglés. Restaurantes, hoteles y cafeterías configuran su pan con una vista previa en 3D.",
  },
  {
    project: AUGUST_COLLECTION,
    summary:
      "Catálogo de una colección privada de arte, con buscador, una ficha por obra con precio y disponibilidad, y un asistente de IA en cada ficha.",
  },
  {
    project: ARCHETYPEX,
    summary: "Test gratuito de 12 preguntas. La IA analiza las respuestas y el informe completo cuesta 1 €.",
  },
]

export function WebExamples() {
  return (
    <PageSection id="ejemplos" title="Ejemplos en producción">
      <Paragraph>Estas webs funcionan hoy en su propio dominio y puedes abrirlas.</Paragraph>
      <CardGrid>
        {EXAMPLES.map(({ project, summary }) => (
          <ProjectCard key={project.id} project={project} summary={summary} />
        ))}
      </CardGrid>
      <Paragraph>
        Todos los proyectos están en mi <TextLink href="/es/alberto-carrasco">perfil</TextLink>.
      </Paragraph>
    </PageSection>
  )
}
