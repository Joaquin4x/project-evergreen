import SettingsForm from "../../components/admin/SettingsForm";
import { useShipping } from "../../context/ShippingContext";
import { getShippingRates, saveShippingRates } from "../../services/shippingService";

const COST = { type: "number", inputMode: "numeric", min: 0, max: 999999, step: 1 };
const TIME = { label: "Tiempo de entrega", maxLength: 60 };

const FIELDS = [
  { name: "montevideo", label: "Montevideo ($)", ...COST },
  { name: "montevideoTime", ...TIME },
  { name: "canelones", label: "Canelones ($)", ...COST },
  { name: "canelonesTime", ...TIME },
  { name: "interior", label: "Interior ($)", ...COST },
  { name: "interiorTime", ...TIME },
  {
    name: "freeFrom",
    label: "Envío gratis desde ($)",
    ...COST,
    min: 1,
    wide: true,
    hint: "Lo que tienen que sumar los productos, sin contar cupones. El retiro (Pick Up) siempre es gratis.",
  },
];

function AdminShipping() {
  const { setRates } = useShipping();
  return (
    <SettingsForm
      title="Envíos"
      intro="Cambian en toda la tienda al guardar. Los pedidos ya hechos conservan su costo."
      fields={FIELDS}
      load={getShippingRates}
      save={saveShippingRates}
      onSaved={setRates}
    />
  );
}

export default AdminShipping;
