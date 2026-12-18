import { Truck } from "lucide-react";
import { useShipping } from "../../context/ShippingContext";

const money = new Intl.NumberFormat("es-UY");

/** Franja superior con el beneficio principal de la tienda. */
function AnnouncementBar() {
  const { rates } = useShipping();

  return (
    <div className="bg-[#C7A15A] px-4 py-2 text-center text-xs font-semibold text-[#101511] sm:text-sm">
      <p className="flex items-center justify-center gap-2">
        <Truck size={16} aria-hidden="true" className="shrink-0" />
        <span>
          {rates
            ? `Envío gratis a todo Uruguay en compras desde $${money.format(rates.freeFrom)}`
            : "Envíos a todo Uruguay"}
          <span className="hidden sm:inline"> · Pagá con Mercado Pago o transferencia</span>
        </span>
      </p>
    </div>
  );
}

export default AnnouncementBar;
