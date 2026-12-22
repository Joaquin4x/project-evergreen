import { useStore } from "../../context/StoreContext";
import { FaInstagram, FaFacebookF, FaWhatsapp } from "react-icons/fa6";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "./Container";
import { getCategories } from "../../services/categoryService";
import { useShipping } from "../../context/ShippingContext";
import { getActiveProducts } from "../../services/productService";
import { categoriesWithProducts, catalogUrl } from "../../utils/categories";

const INFO_LINKS = [
  { label: "Nosotros", to: "/nosotros" },
  { label: "Contacto", to: "/contacto" },
  { label: "Seguí tu pedido", to: "/pedido" },
  { label: "Términos y políticas", to: "/terminos" },
];

function Footer() {
  const { store } = useStore();
  const { rates } = useShipping();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getCategories(), getActiveProducts()])
      .then(([categoryData, products]) => {
        if (!cancelled) setCategories(categoriesWithProducts(categoryData, products));
      })
      .catch(() => {
        // Sin API, la columna Tienda queda con los enlaces fijos.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const shopLinks = [
    { label: "Todo el catálogo", to: "/catalogo" },
    ...categories.map((category) => ({ label: category.name, to: catalogUrl(category.name) })),
    { label: "Armá tu mix", to: "/armar-mix" },
  ];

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
                href={`https://instagram.com/${store.instagram}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="-m-2 p-2 text-[#B8B3A7] transition hover:text-[#C7A15A]"
              >
                <FaInstagram size={22} />
              </a>

              <a
                href={store.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="-m-2 p-2 text-[#B8B3A7] transition hover:text-[#C7A15A]"
              >
                <FaWhatsapp size={22} />
              </a>

              <a
                href="https://facebook.com/NaturalChilluy"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="-m-2 p-2 text-[#B8B3A7] transition hover:text-[#C7A15A]"
              >
                <FaFacebookF size={20} />
              </a>
            </div>
          </div>

          <FooterColumn title="Tienda" links={shopLinks} />

          <FooterColumn title="Información" links={INFO_LINKS} />

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#9EAD82]">Envíos</h4>
            <ul className="mt-6 space-y-3">
              <li>Montevideo{rates && ` · $${rates.montevideo}`}</li>
              <li>Canelones{rates && ` · $${rates.canelones}`}</li>
              <li>Interior{rates && ` · $${rates.interior}`}</li>
              <li>Retiro en local · gratis</li>
              {rates && (
                <li className="font-semibold text-[#C7A15A]">
                  Envío gratis desde ${rates.freeFrom.toLocaleString("es-UY")}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#C7A15A]/10 py-6 text-sm text-[#9EAD82]">
          © {new Date().getFullYear()} Natural Chill. Todos los derechos reservados.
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
          <li key={link.to}>
            <Link to={link.to} className="hover:text-[#C7A15A] transition">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Footer;
