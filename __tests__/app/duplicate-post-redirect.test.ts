/** @jest-environment node */
import nextConfig from "../../next.config.mjs"

describe("duplicate post redirect", () => {
  it("permanently redirects the old software-personal slug to the kept post", async () => {
    const redirects = await nextConfig.redirects()
    expect(redirects).toContainEqual({
      source: "/es/blog/software-personal-crea-tus-herramientas-con-ia-en-tu-pyme",
      destination: "/es/blog/software-personal-crear-tus-propias-herramientas-con-ia",
      permanent: true,
    })
  })
})
