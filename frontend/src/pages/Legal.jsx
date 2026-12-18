import { useStore } from "../context/StoreContext";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import { useShipping } from "../context/ShippingContext";

const UPDATED = "17 de diciembre de 2026";

const freeShippingText = (rates) =>
  rates ? [`Las compras desde $${rates.freeFrom.toLocaleString("es-UY")} tienen envío gratis a todo Uruguay.`] : [];

// Cada sección: título, id para enlazar (#envios, etc.) y bloques con título opcional,
// párrafos (p) y listas (list, o steps si van numeradas).
// Los costos y tiempos de envío salen del panel; mientras cargan, el texto va sin ellos.
const buildSections = (rates, store) => [
  {
    id: "terminos",
    title: "Términos de uso",
    blocks: [
      {
        title: "Aceptación",
        p: [
          "Al usar este sitio aceptás estos términos en su totalidad. Natural Chill Uruguay puede actualizarlos en cualquier momento; la versión vigente es siempre la publicada en esta página.",
          `Estos términos aplican a todas las compras hechas en la tienda online y por WhatsApp al ${store.whatsapp}.`,
        ],
      },
      {
        title: "Sobre Natural Chill Uruguay",
        p: [
          "Somos un emprendimiento 100% online dedicado a la venta de frutos secos, semillas, granola, snack mixes y mantequillas de frutos secos, con envíos a todo Uruguay.",
        ],
        list: [`WhatsApp: ${store.whatsapp}`, `Instagram: @${store.instagram}`, `Email: ${store.email}`],
      },
      {
        title: "Alérgenos",
        p: [
          "Si tenés alguna alergia o restricción alimentaria, consultanos antes de comprar. Nuestros productos se manipulan en un ambiente donde puede haber trazas de maní, gluten, lácteos y otros alérgenos.",
          "Las imágenes son de referencia. El peso exacto puede variar ±5%.",
        ],
      },
    ],
  },
  {
    id: "compras",
    title: "Compras y pagos",
    blocks: [
      {
        title: "Proceso de compra",
        p: ["Podés comprar en la tienda online o por WhatsApp. El pedido queda confirmado cuando recibís nuestra confirmación."],
        steps: [
          "Elegí los productos y el tamaño, o armá tu propio mix.",
          "Agregalos al carrito y completá tus datos.",
          "Elegí el método de pago.",
          "Recibís la confirmación por email, con el código para seguir tu pedido.",
        ],
      },
      {
        title: "Métodos de pago",
        list: [
          "Mercado Pago: tarjetas de crédito y débito (incluye cuotas) y los demás medios que ofrece Mercado Pago. Natural Chill no ve ni guarda los datos de tu tarjeta.",
          "Transferencia bancaria: te pasamos los datos al confirmar el pedido.",
        ],
      },
      {
        title: "Precios y facturación",
        p: [
          "Todos los precios están en pesos uruguayos (UYU). El precio y el stock se confirman al finalizar la compra.",
          "Natural Chill emite factura electrónica para todas las compras. Si necesitás factura a nombre de una empresa, indicalo al comprar.",
          ...freeShippingText(rates),
        ],
      },
      {
        title: "Cancelación de pedidos",
        p: [
          `Podés cancelar dentro de las 2 horas de confirmado el pedido, siempre que no haya sido despachado. Escribinos por WhatsApp al ${store.whatsapp}. Si ya lo pagaste con Mercado Pago, te devolvemos el dinero por el mismo medio.`,
        ],
      },
    ],
  },
  {
    id: "envios",
    title: "Envíos y entregas",
    blocks: [
      {
        title: "Costos y tiempos de entrega",
        list: [
          `Montevideo: ${rates ? `$${rates.montevideo}. ${rates.montevideoTime}` : "…"}`,
          `Canelones y área metropolitana: ${rates ? `$${rates.canelones}. ${rates.canelonesTime}` : "…"}`,
          `Interior del país: ${rates ? `$${rates.interior}. ${rates.interiorTime}` : "…"}`,
          "Retiro personal: sin costo, coordinando por WhatsApp.",
        ],
      },
      { p: freeShippingText(rates) },
      {
        title: "Procesamiento y despacho",
        p: [
          "Los pedidos hechos antes de las 13:00 de lunes a viernes se procesan el mismo día. Los hechos después, o durante el fin de semana, se procesan el siguiente día hábil.",
        ],
        list: ["Lunes a viernes: 9:00 a 18:00.", "Sábados: 9:00 a 13:00.", "Domingos y feriados: sin operaciones."],
      },
      {
        title: "Seguimiento",
        p: [
          "Podés ver el estado de tu pedido en cualquier momento en «Seguí tu pedido» con el código que te llega por email. Cuando lo despachamos, te mandamos el número de seguimiento por WhatsApp.",
        ],
      },
      {
        title: "Problemas con la entrega",
        p: [`Si tu pedido llega dañado o en malas condiciones, sacale una foto antes de abrirlo y escribinos enseguida por WhatsApp al ${store.whatsapp}.`],
      },
    ],
  },
  {
    id: "devoluciones",
    title: "Devoluciones y cambios",
    blocks: [
      {
        p: [
          "Aceptamos devoluciones cuando el producto llega dañado, equivocado o en mal estado.",
          "Tenés 48 horas desde que recibís el pedido para reclamar, por WhatsApp y con una foto del producto. Lo resolvemos con la reposición del producto o el reembolso total, en 5 a 7 días hábiles.",
        ],
      },
      {
        title: "Qué cubre",
        list: [
          "Producto equivocado: te mandamos el correcto sin costo.",
          "Producto dañado en el envío: reposición o reembolso total.",
          "Producto en mal estado: reposición o reembolso total.",
          "Faltante en el pedido: te mandamos lo que faltó sin costo.",
        ],
      },
      {
        title: "Qué no cubre",
        list: [
          "Productos ya abiertos o consumidos, salvo que tengan un defecto de calidad.",
          "Problemas por mal almacenamiento después de la entrega.",
          "Preferencias de gusto o sabor.",
          "Errores en la dirección que indicó quien compró.",
        ],
      },
      {
        title: "Cómo iniciar una devolución",
        steps: [
          `Escribinos por WhatsApp al ${store.whatsapp} dentro de las 48 horas de recibido el pedido.`,
          "Contanos el problema y mandanos una foto del producto.",
          "Lo revisamos y te respondemos en un máximo de 24 horas hábiles.",
          "Coordinamos la solución: reposición, cambio o reembolso.",
        ],
      },
    ],
  },
  {
    id: "privacidad",
    title: "Privacidad y datos personales",
    blocks: [
      {
        title: "Qué datos guardamos",
        p: [
          "Cuando comprás o nos escribís guardamos tu nombre, email, teléfono, dirección de entrega y el historial de tus pedidos. Si creás una cuenta, también guardamos tus mixes guardados y tu contraseña cifrada: nadie, ni siquiera nosotros, puede leerla.",
          "El carrito y tu sesión se guardan en tu propio navegador.",
        ],
      },
      {
        title: "Para qué los usamos",
        list: [
          "Procesar y entregar tus pedidos.",
          "Comunicarnos con vos sobre tu compra.",
          "Mandarte novedades y promociones, solo si lo autorizaste.",
          "Mejorar la tienda.",
          "Cumplir obligaciones legales y fiscales.",
        ],
      },
      { p: ["No vendemos, alquilamos ni compartimos tus datos personales con terceros para fines comerciales."] },
      {
        title: "Servicios que usamos",
        list: [
          "Mercado Pago: para cobrar los pagos online. Los datos de tu tarjeta los maneja Mercado Pago.",
          "Brevo: para enviarte los emails de confirmación de pedido y de tu cuenta.",
          "Railway y Vercel: alojan la tienda y su base de datos.",
        ],
      },
      {
        title: "Tus derechos (Ley 18.331)",
        p: [
          `Tenés derecho a acceder a tus datos personales, corregirlos, pedir que los borremos u oponerte a que los usemos, incluida tu cuenta. Para hacerlo, escribinos por WhatsApp al ${store.whatsapp} o a ${store.email}.`,
        ],
      },
    ],
  },
];

function Legal() {
  const { store } = useStore();
  const { rates } = useShipping();
  const sections = buildSections(rates, store);

  return (
    <main className="bg-[#101511] pt-28 pb-24 text-left text-[#F3EFE6]">
      <Container>
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#C7A15A]">Legal</p>
          <h1 className="mt-4 text-4xl font-bold md:text-5xl">Términos y políticas</h1>
          <p className="mt-4 text-lg text-[#B8B3A7]">
            Todo lo que necesitás saber antes, durante y después de tu compra.
          </p>
          <p className="mt-2 text-sm text-[#9EAD82]">Última actualización: {UPDATED}.</p>

          <nav aria-label="Secciones" className="mt-8 flex flex-wrap gap-2">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-full border border-[#C7A15A]/25 px-4 py-2 text-sm text-[#B8B3A7] transition hover:border-[#C7A15A] hover:text-[#C7A15A]"
              >
                {section.title}
              </a>
            ))}
          </nav>

          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="mt-10 scroll-mt-28 rounded-2xl border border-[#C7A15A]/10 bg-[#182018] p-6 md:p-10"
            >
              <p className="text-sm font-semibold text-[#C7A15A]">{String(index + 1).padStart(2, "0")}</p>
              <h2 className="mt-1 text-2xl font-bold md:text-3xl">{section.title}</h2>
              {section.blocks.map((block, i) => (
                <div key={i} className="mt-6">
                  {block.title && <h3 className="text-lg font-semibold text-[#F3EFE6]">{block.title}</h3>}
                  {block.p?.map((text) => (
                    <p key={text} className="mt-2 leading-relaxed text-[#B8B3A7]">
                      {text}
                    </p>
                  ))}
                  {block.list && (
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[#B8B3A7] marker:text-[#C7A15A]">
                      {block.list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {block.steps && (
                    <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[#B8B3A7] marker:font-semibold marker:text-[#C7A15A]">
                      {block.steps.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ol>
                  )}
                </div>
              ))}
            </section>
          ))}

          <p className="mt-10 text-[#B8B3A7]">
            ¿Te quedó alguna duda?{" "}
            <a href={store.whatsappUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#C7A15A] hover:underline">
              Escribinos por WhatsApp
            </a>{" "}
            o pasá por{" "}
            <Link to="/contacto" className="font-semibold text-[#C7A15A] hover:underline">
              Contacto
            </Link>
            .
          </p>
        </div>
      </Container>
    </main>
  );
}

export default Legal;
