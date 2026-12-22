import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { LazyMotion, domAnimation } from "framer-motion";
import { CartProvider } from "./pages/CartContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { StoreProvider } from "./context/StoreContext.jsx";
import { ShippingProvider } from "./context/ShippingContext.jsx";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <StoreProvider>
            <ShippingProvider>
              {/* Solo las animaciones que usa la tienda (aparecer al hacer scroll), no todo framer-motion. */}
              <LazyMotion features={domAnimation}>
                <App />
              </LazyMotion>
            </ShippingProvider>
          </StoreProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);