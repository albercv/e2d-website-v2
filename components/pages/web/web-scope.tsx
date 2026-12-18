import { BulletList, PageSection, Paragraph, TextLink, Strong } from "../page-primitives"

export function WebWhenItPaysOff() {
  return (
    <PageSection id="cuando-compensa" title="¿Web a medida o plantilla?">
      <Paragraph>
        No siempre compensa. Si tu web solo tiene que contar qué haces y dar un teléfono, una plantilla bien elegida
        puede bastarte, y te lo diré.
      </Paragraph>
      <Paragraph>Compensa hacerla a medida cuando:</Paragraph>
      <BulletList
        items={[
          "La web tiene que hacer parte del trabajo: reservar, cobrar, vender productos digitales o recoger pedidos con tus reglas.",
          "Tus clientes necesitan algo que no trae ninguna plantilla, como configurar un producto antes de pedirlo o consultar una ficha con información propia.",
          "Necesitas la web en varios idiomas, con el mismo cuidado en cada uno.",
          "Tiene que conectarse con herramientas que ya usas.",
          "Quieres que el código sea tuyo y poder llevártelo a otro equipo si algún día lo necesitas.",
        ]}
      />
      <Paragraph>
        Si dudas entre comprar una herramienta hecha o encargar una propia, lo explico en{" "}
        <TextLink href="/es/blog/software-a-medida-para-pymes-que-cambio-en-verano-de-2026">
          cuándo compensa desarrollar en lugar de comprar
        </TextLink>
        .
      </Paragraph>
    </PageSection>
  )
}

export function WebCapabilities() {
  return (
    <PageSection id="que-puede-hacer" title="Qué puede hacer tu web">
      <BulletList
        items={[
          <><Strong>Reservas y pagos.</Strong> Cada servicio en su página, con reserva de cita, cobro con Stripe y confirmación por correo.</>,
          <><Strong>Venta de productos digitales.</Strong> El cliente paga y el producto le llega por correo, sin que intervengas.</>,
          <><Strong>Varios idiomas.</Strong> Cada página, en cada idioma que hablen tus clientes.</>,
          <><Strong>Configuradores de producto.</Strong> El cliente elige forma, tamaño u opciones, ve una vista previa, también en 3D, y pide presupuesto de esa configuración.</>,
          <><Strong>Catálogos con ficha por producto.</Strong> Fotos, precio, disponibilidad, buscador y un asistente de IA que responde a las preguntas sobre cada ficha.</>,
          <><Strong>Tests para captar clientes.</Strong> Un test gratuito que termina en un informe de pago.</>,
          <><Strong>Edición sin programador.</Strong> Cambias textos, fotos y precios tú mismo.</>,
        ]}
      />
    </PageSection>
  )
}
