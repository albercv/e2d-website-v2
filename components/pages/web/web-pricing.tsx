import { BulletList, PageSection, Paragraph, TextLink, Strong } from "../page-primitives"
import { FERDY_POST_PATH } from "@/lib/showcase/projects"

export function WebPricing() {
  return (
    <PageSection id="precio-y-plazo" title="¿Cuánto cuesta y cuánto tarda una web a medida?">
      <Paragraph>
        Depende de lo que tenga que hacer la web. Después de la primera conversación recibes una propuesta por escrito
        con el precio y el plazo cerrados, sin horas extra.
      </Paragraph>
      <Paragraph>
        Como orientación, una landing suele tardar dos o tres semanas en estar publicada, y una plataforma completa,
        entre seis y diez. La web de Ferdy, con reservas, pagos, ebooks, correos automáticos y edición de contenidos,
        se entregó en un mes. Cuánto costó lo cuento en el <TextLink href={FERDY_POST_PATH}>caso de Ferdy</TextLink>.
      </Paragraph>
      <Paragraph>Lo que más mueve el precio:</Paragraph>
      <BulletList
        items={[
          <><Strong>Lo que la web tiene que hacer:</Strong> reservas, pagos, área privada o pedidos.</>,
          <><Strong>Los idiomas:</Strong> cada uno es otra versión de cada página.</>,
          <><Strong>Las piezas especiales:</Strong> un configurador, una vista en 3D o un asistente de IA.</>,
          <><Strong>Las conexiones con otras herramientas:</Strong> si la web tiene que hablar con la facturación, el gestor de clientes u otro programa que ya usas.</>,
        ]}
      />
      <Paragraph>
        Si vas a pedir presupuestos, antes te servirá leer{" "}
        <TextLink href="/es/blog/elementos-esenciales-de-una-pagina-web-profesional">
          los elementos esenciales de una página web profesional
        </TextLink>{" "}
        y{" "}
        <TextLink href="/es/blog/donde-contratar-un-servicio-de-diseno-web-personalizado">
          dónde contratar un servicio de diseño web personalizado
        </TextLink>
        .
      </Paragraph>
    </PageSection>
  )
}

export function WebCodeOwnership() {
  return (
    <PageSection id="codigo" title="El código es tuyo">
      <Paragraph>
        Escribo todo el código, sin plantillas ni constructores de páginas. Cuando el proyecto termina, es tuyo al
        cien por cien y sin licencias mensuales: si un día quieres cambiar de programador, te lo llevas.
      </Paragraph>
      <Paragraph>
        Una web publicada necesita atención: el software en el que se apoya se actualiza y los servicios externos
        cambian. Si quieres, después de publicarla me encargo de mantenerla y de ir mejorándola. Las condiciones las
        acordamos en cada proyecto.
      </Paragraph>
    </PageSection>
  )
}

export function WebRemote() {
  return (
    <PageSection id="en-remoto" title="En remoto, en español y en inglés">
      <Paragraph>
        Trabajo en remoto con empresas de toda España y del norte de Europa. Hablamos en español o en inglés, por
        llamada, WhatsApp o correo. Åby Foods, por ejemplo, está en Finlandia.
      </Paragraph>
    </PageSection>
  )
}
