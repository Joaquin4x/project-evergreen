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
      intro="Cómo te contactan y dónde te transfieren. Cambian en toda la tienda al guardar."
      fields={FIELDS}
      load={getStoreInfo}
      save={saveStoreInfo}
      onSaved={setStore}
    />
  );
}

export default AdminStore;
