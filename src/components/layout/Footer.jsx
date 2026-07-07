import { FaInstagram, FaFacebookF, FaWhatsapp } from "react-icons/fa6";
import Container from "./Container";

function Footer() {
  return (
    <footer className="bg-[#1B241C] text-[#B8B3A7] border-t border-[#C7A15A]/10">
      <Container>
        <div className="grid gap-12 py-20 md:grid-cols-4">
          <div>
            <h3 className="text-2xl font-bold text-[#F3EFE6]">Natural Chill</h3>
            <p className="mt-6 max-w-xs leading-relaxed text-[#9EAD82]">
              Naturaleza en su estado más honesto.
            </p>
            <a
              href="https://naturalchill.com.uy"
              className="mt-5 font-medium text-[#F3EFE6] hover:text-[#C7A15A] transition"
            >
              naturalchill.com.uy
            </a>{" "}
            <div className="mt-5 flex gap-5 justify-center">
              <a
                href="https://instagram.com/naturalchilluy"
                target="_blank"
                rel="noreferrer"
                className="text-[#B8B3A7] transition hover:text-[#C7A15A]"
              >
                <FaInstagram size={22} />
              </a>

              <a
                href="https://wa.me/59895826290"
                target="_blank"
                rel="noreferrer"
                className="text-[#B8B3A7] transition hover:text-[#C7A15A]"
              >
                <FaWhatsapp size={22} />
              </a>

              <a
                href="https://facebook.com/NaturalChilluy"
                target="_blank"
                rel="noreferrer"
                className="text-[#B8B3A7] transition hover:text-[#C7A15A]"
              >
                <FaFacebookF size={20} />
              </a>
            </div>
          </div>

          <FooterColumn
            title="Tienda"
            links={[
              "Frutos Secos",
              "Semillas",
              "Granola",
              "Mixes",
              "Pistachos",
            ]}
          />

          <FooterColumn
            title="Información"
            links={["Nosotros", "Blog", "Contacto", "Envíos y Devoluciones"]}
          />

          <FooterColumn
            title="Legal"
            links={["Privacidad", "Términos y Políticas"]}
          />
        </div>

        <div className="border-t border-[#C7A15A]/10 py-6 text-sm text-[#9EAD82]">
          © 2026 Natural Chill. Todos los derechos reservados.
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <h4 className="text-xs font-bold uppercase tracking-widest text-[#9EAD82]">
        {title}
      </h4>

      <ul className="mt-6 space-y-3">
        {links.map((link) => (
          <li key={link}>
            <a href="#" className="hover:text-[#C7A15A] transition">
              {link}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Footer;
