import SettingsForm from "../../components/admin/SettingsForm";
import { useStore } from "../../context/StoreContext";
import { getStoreInfo, saveStoreInfo } from "../../services/storeService";

const FIELDS = [
  {
    name: "transferAccount",
    label: "Cuenta para transferencias",
    wide: true,
    maxLength: 250,
    hint: "Banco, tipo y número de cuenta, y el titular si querés. El cliente lo lee tal cual en el checkout, en su pedido y en el mail: revisalo bien.",
  },
  {
    name: "transferDiscountPercent",
    label: "Descuento por transferencia (%)",
    type: "number",
    inputMode: "numeric",
    min: 0,
    max: 50,
    step: 1,
    wide: true,
    hint: "Se descuenta de los productos (no del envío) en los pedidos de la tienda pagados por transferencia. 0 para no dar descuento.",
  },
  {
    name: "mercadoPagoFeePercent",
    label: "Comisión de Mercado Pago (%)",
    type: "number",
    inputMode: "decimal",
    min: 0,
    max: 30,
    step: 0.01,
    wide: true,
    hint: "Lo que te descuenta Mercado Pago por cada cobro (miralo en tu cuenta). No cambia lo que paga el cliente: solo se resta de la ganancia del Dashboard.",
  },
  {
    name: "whatsapp",
    label: "WhatsApp",
    type: "tel",
    pattern: "09\\d ?\\d{3} ?\\d{3}",
    title: "Un celular de Uruguay, como 095 826 290",
  },
  {
    name: "instagram",
    label: "Instagram",
    pattern: "[A-Za-z0-9._]{1,30}",
    title: "Solo el usuario, sin @ ni link",
    hint: "Solo el usuario, sin @.",
  },
  {
    name: "email",
    label: "Email de contacto",
    type: "email",
    maxLength: 150,
    wide: true,
    hint: "El que ven los clientes. Los avisos de pedidos y de stock siguen llegando al mismo mail de hoy.",
  },
];

function AdminStore() {
  const { setStore } = useStore();
  return (
    <SettingsForm
      title="Datos del negocio"
      intro="Cómo te contactan, dónde te transfieren y cuánto descontás por transferencia. Cambian en toda la tienda al guardar."
      fields={FIELDS}
      load={getStoreInfo}
      save={saveStoreInfo}
      onSaved={setStore}
    />
  );
}

export default AdminStore;
