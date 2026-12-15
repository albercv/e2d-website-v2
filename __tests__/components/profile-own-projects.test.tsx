/** @jest-environment jsdom */
import { render, screen } from "@testing-library/react"
import "@testing-library/jest-dom"
import { ProfileOwnProjects } from "@/components/pages/profile/profile-projects"
import { OWN_PROJECTS } from "@/lib/showcase/projects"

const GITHUB_LINKS = [
  { name: "github.com/albercv/tsots", href: "https://github.com/albercv/tsots" },
  { name: "github.com/albercv/NeuralColosseum", href: "https://github.com/albercv/NeuralColosseum" },
]

const POST_LINKS = [
  {
    name: "Leer cómo funciona",
    href: "/es/blog/editar-videos-con-ia-en-mac-gratis-y-de-codigo-abierto",
  },
  {
    name: "Leer qué es Odín",
    href: "/es/blog/cerebro-digital-empresarial-que-es-el-proyecto-odin",
  },
  {
    name: "Leer cómo juegan los modelos",
    href: "/es/blog/modelos-de-decision-de-ia-miralos-decidir-en-un-videojuego",
  },
]

describe("ProfileOwnProjects", () => {
  it("renders one card per own project, each labelled as an own project", () => {
    render(<ProfileOwnProjects />)
    expect(screen.getAllByRole("article")).toHaveLength(OWN_PROJECTS.length)
    expect(screen.getAllByText("Proyecto propio")).toHaveLength(OWN_PROJECTS.length)
  })

  it("shows TSOTS, Odín and Neural Colosseum by name", () => {
    render(<ProfileOwnProjects />)
    for (const name of [
      "The Silence of the Shorts (TSOTS)",
      "Odín, gestión documental con IA",
      "Coliseo Neuronal (Neural Colosseum)",
    ]) {
      expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument()
    }
  })

  it.each(GITHUB_LINKS)("links the repository $href in a new tab", ({ name, href }) => {
    render(<ProfileOwnProjects />)
    const link = screen.getByRole("link", { name })
    expect(link).toHaveAttribute("href", href)
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
  })

  it.each(POST_LINKS)("links the article $href", ({ name, href }) => {
    render(<ProfileOwnProjects />)
    expect(screen.getByRole("link", { name })).toHaveAttribute("href", href)
  })

  it("keeps the clarification that these are not client cases", () => {
    render(<ProfileOwnProjects />)
    expect(screen.getByText("Estos proyectos son míos: no son casos de clientes.")).toBeInTheDocument()
  })
})
