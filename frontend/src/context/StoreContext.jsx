import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getStoreInfo } from "../services/storeService";

// Para que haya cómo contactarnos mientras carga o si la API no responde. La cuenta bancaria
// no está a propósito: una vieja mandaría la plata a otro lado.
const FALLBACK = {
  whatsapp: "095 826 290",
  whatsappUrl: "https://wa.me/59895826290",
  email: "naturalchilluy@gmail.com",
  instagram: "naturalchilluy",
  transferAccount: null,
};

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [store, setStore] = useState(FALLBACK);

  const refresh = useCallback(() => getStoreInfo().then(setStore).catch(() => {}), []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <StoreContext.Provider value={{ store, setStore, refresh }}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  return useContext(StoreContext);
}
