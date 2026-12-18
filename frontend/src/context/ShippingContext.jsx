import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getShippingRates } from "../services/shippingService";

const ShippingContext = createContext(null);

/** Costos de envío de la tienda. `rates` es null hasta que cargan: nunca se muestra un precio inventado. */
export function ShippingProvider({ children }) {
  const [rates, setRates] = useState(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(
    () =>
      getShippingRates()
        .then((data) => {
          setRates(data);
          setFailed(false);
        })
        .catch(() => setFailed(true)),
    [],
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ShippingContext.Provider value={{ rates, setRates, failed, refresh }}>{children}</ShippingContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShipping() {
  return useContext(ShippingContext);
}
