import { PageHeader, PageSection, Paragraph, TextLink } from "../page-primitives"

export function WebHero() {
  return (
    <PageHeader
      eyebrow="Servicio"
      title="Diseño y desarrollo web a medida para empresas"
      lead={
        <>
          Webs y aplicaciones web que hacen el trabajo que tu negocio necesita: explicar, reservar, cobrar o recoger
          pedidos. Soy <TextLink href="/es/alberto-carrasco">Alberto Carrasco</TextLink>. Diseño, programo y pongo en
          marcha cada proyecto yo mismo, en remoto, para empresas de toda España y del norte de Europa.
        </>
      }
    />
  )
}

export function WebWhatIs() {
  return (
    <PageSection id="que-es" title="Qué es una web a medida">
      <Paragraph>
        Una web a medida es una web diseñada y programada para un negocio concreto, sin partir de una plantilla ni de
        un constructor de páginas. La estructura, el diseño y las funciones salen de cómo trabajas: qué tiene que
        entender quien llega, qué tiene que poder hacer y qué pasa después.
      </Paragraph>
      <Paragraph>
        Una aplicación web va un poco más lejos: un área privada, un configurador o un proceso de pedido que se usa
        desde el navegador, sin instalar nada.
      </Paragraph>
    </PageSection>
  )
}
