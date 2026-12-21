import { useStore } from "../context/StoreContext";
import { availableUnits, packOptions, saleUnitLabel } from "../utils/productUnits";
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Minus, Plus } from "lucide-react";

import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import RelatedProducts from "../components/product/RelatedProducts";
import { useCart } from "./useCart";
import { getProductById } from "../services/productService";
import { getImageUrl } from "../utils/imageUrl";
import usePageMeta from "../hooks/usePageMeta";
import { useShipping } from "../context/ShippingContext";


function ProductDetail() {
  const { store } = useStore();
  const { rates } = useShipping();
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [packGrams, setPackGrams] = useState(null);
  // Con sal / sin sal: sin elegir hasta que el cliente lo indique.
  const [salted, setSalted] = useState(null);

  const { addToCart, closeCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError(null);

        const data = await getProductById(id);

        setProduct(data);
      } catch (error) {
        console.error("Error cargando producto:", error);
        setError(error);
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  usePageMeta(
    product?.active ? product.name : null,
    `${product?.description ? `${product.description} ` : ""}Comprá online con envío a todo Uruguay.`,
  );

  // -------------------------
  // CARGANDO
  // -------------------------

  if (loading) {
    return (
      <main className="min-h-screen bg-[#101511] pt-28 text-[#F3EFE6]">
        <Container>
          <p className="text-[#B8B3A7]">
            Cargando producto...
          </p>
        </Container>
      </main>
    );
  }

  // -------------------------
  // ERROR / PRODUCTO NO EXISTE
  // -------------------------

  // Un producto oculto desde el panel tampoco se muestra por URL directa.
  if (error || !product || !product.active) {
    return (
      <main className="min-h-screen bg-[#101511] pt-28 text-[#F3EFE6]">
        <Container>
          <h1 className="text-4xl font-bold">
            Producto no encontrado
          </h1>

          <Link
            to="/catalogo"
            className="mt-6 inline-block text-[#C7A15A]"
          >
            Volver al catálogo
          </Link>
        </Container>
      </main>
    );
  }

  // -------------------------
  // PRODUCTO
  // -------------------------

  const image = getImageUrl(product.imageUrl);
  // Paquetes (250 g, 500 g, 1 kg): por defecto, el más chico que tenga stock.
  const packs = packOptions(product);
  const selectedPack =
    packs.find((p) => p.grams === packGrams) ??
    packs.find((p) => availableUnits(product, p.grams) > 0) ??
    packs[0] ??
    null;
  const available = availableUnits(product, selectedPack?.grams);
  const unitLabel = selectedPack ? "" : saleUnitLabel(product);
  const shownPrice = selectedPack ? selectedPack.price : product.price;

  const choosePack = (grams) => {
    setPackGrams(grams);
    setQuantity(1);
  };

  const decrease = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const increase = () => {
    if (quantity < available) {
      setQuantity(quantity + 1);
    }
  };

  const needsSalt = Boolean(product.saltChoice) && salted === null;
  const saltValue = product.saltChoice ? salted : null;

  const handleAddToCart = () => {
    if (needsSalt) return;
    addToCart(product, quantity, selectedPack, saltValue);
  };

  // Agrega al carrito y va directo a finalizar la compra.
  const handleBuyNow = () => {
    if (needsSalt) return;
    addToCart(product, quantity, selectedPack, saltValue);
    closeCart();
    navigate("/checkout");
  };

  // Para que Google muestre el precio y si hay stock.
  const prices = packs.length > 0 ? packs.map((pack) => pack.price) : [Number(product.price)];
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || undefined,
    image: image ? new URL(image, window.location.origin).href : undefined,
    brand: { "@type": "Brand", name: "Natural Chill" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "UYU",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
      availability: `https://schema.org/${available > 0 ? "InStock" : "OutOfStock"}`,
    },
  };

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
      {/* "<" escapado: el texto del producto no puede cerrar el script. */}
      <script type="application/ld+json">{JSON.stringify(structuredData).replace(/</g, "\\u003c")}</script>
      <Container>

        <Link
          to="/catalogo"
          className="mb-10 inline-flex items-center gap-2 text-[#B8B3A7] transition hover:text-[#C7A15A]"
        >
          <ArrowLeft size={18} />
          Volver al catálogo
        </Link>

        <section className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:grid-rows-[auto_1fr] lg:gap-x-16">

          {/* IMAGEN */}

          <div>
            <div className="overflow-hidden rounded-3xl bg-[#182018]">

              {image ? (
                <img
                  src={image}
                  alt={product.name}
                  className="h-[420px] w-full object-cover md:h-[560px] lg:h-[680px]"
                />
              ) : (
                <div className="flex h-[420px] items-center justify-center bg-[#222B22] text-gray-500 md:h-[560px] lg:h-[680px]">
                  Imagen no disponible
                </div>
              )}

            </div>
          </div>

          {/* INFORMACIÓN */}

          <div className="self-start lg:sticky lg:top-32 lg:row-span-2">

            <p className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
              {product.categoryName}
            </p>

            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
              {product.name}
            </h1>

            <p className="mt-6 text-2xl font-bold">
              ${shownPrice}
              {unitLabel && (
                <span className="ml-2 text-base font-normal text-[#B8B3A7]">
                  por {unitLabel}
                </span>
              )}
            </p>

            {/* TAMAÑO */}

            {packs.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 text-sm font-semibold text-[#B8B3A7]">Tamaño</p>
                <div className="flex flex-wrap justify-center gap-3" role="radiogroup" aria-label="Tamaño">
                  {packs.map((pack) => {
                    const isSelected = pack.grams === selectedPack?.grams;
                    const soldOut = availableUnits(product, pack.grams) <= 0;
                    return (
                      <button
                        key={pack.grams}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => choosePack(pack.grams)}
                        className={`rounded-xl border px-4 py-2 text-sm transition ${
                          isSelected
                            ? "border-[#C7A15A] bg-[#C7A15A]/15 text-[#F3EFE6]"
                            : "border-[#C7A15A]/25 text-[#B8B3A7] hover:border-[#C7A15A]/60"
                        } ${soldOut ? "opacity-50" : ""}`}
                      >
                        <span className="block font-semibold">{pack.label}</span>
                        <span className="block text-xs">{soldOut ? "Sin stock" : `$${pack.price}`}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SAL */}

            {product.saltChoice && (
              <div className="mt-6">
                <p className="mb-3 text-sm font-semibold text-[#B8B3A7]">¿Con sal o sin sal?</p>
                <div className="flex justify-center gap-3" role="radiogroup" aria-label="Con sal o sin sal">
                  {[
                    { value: true, label: "Con sal" },
                    { value: false, label: "Sin sal" },
                  ].map((option) => {
                    const isSelected = salted === option.value;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSalted(option.value)}
                        className={`rounded-xl border px-5 py-2 text-sm font-semibold transition ${
                          isSelected
                            ? "border-[#C7A15A] bg-[#C7A15A]/15 text-[#F3EFE6]"
                            : "border-[#C7A15A]/25 text-[#B8B3A7] hover:border-[#C7A15A]/60"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STOCK */}

            <p className="mt-3 text-sm text-[#9EAD82]">
              {selectedPack
                ? `Disponibles: ${available} paquete${available === 1 ? "" : "s"} de ${selectedPack.label}`
                : `Stock disponible: ${available}${unitLabel ? ` × ${unitLabel}` : ""}`}
            </p>

            {/* CANTIDAD */}

            <div className="mt-8">

              <p className="mb-3 text-sm font-semibold text-[#B8B3A7]">
                Cantidad
              </p>

              <div className="inline-flex items-center border border-[#C7A15A]/30">

                <button
                  type="button"
                  aria-label="Quitar uno"
                  onClick={decrease}
                  disabled={quantity <= 1}
                  className="px-4 py-2 disabled:opacity-30"
                >
                  <Minus size={16} />
                </button>

                <span className="px-4">
                  {quantity}
                </span>

                <button
                  type="button"
                  aria-label="Agregar uno"
                  onClick={increase}
                  disabled={quantity >= available}
                  className="px-4 py-2 disabled:opacity-30"
                >
                  <Plus size={16} />
                </button>

              </div>

            </div>

            {/* BOTONES */}

            <div className="mt-8 flex flex-col gap-4">
              {needsSalt && available > 0 && (
                <p className="text-sm text-[#C7A15A]">Elegí si lo querés con sal o sin sal.</p>
              )}

              <Button
                className="w-full py-4"
                onClick={handleAddToCart}
                disabled={available <= 0 || needsSalt}
              >
                {available > 0
                  ? "Agregar al carrito"
                  : "Sin stock"}
              </Button>

              <Button
                variant="secondary"
                className="w-full py-4"
                onClick={handleBuyNow}
                disabled={available <= 0 || needsSalt}
              >
                Comprar ahora
              </Button>

            </div>

            {/* INFORMACIÓN */}

            <div className="mt-10">

              <h2 className="text-xl font-bold text-[#C7A15A]">
                Información
              </h2>

              <ul className="mt-4 space-y-2 text-[#9EAD82]">
                <li>
                  Envíos a todo Uruguay
                  {rates &&
                    `: Montevideo $${rates.montevideo}, Canelones $${rates.canelones}, Interior $${rates.interior}. Gratis en compras desde $${rates.freeFrom.toLocaleString("es-UY")}`}
                  .
                </li>
                <li>Retiro coordinado sin costo.</li>
                <li>Pagás con Mercado Pago o transferencia bancaria.</li>
              </ul>

            </div>

            <Button
              variant="secondary"
              className="mt-8 w-full"
              href={store.whatsappUrl}
              target="_blank"
            >
              ¿Tenés dudas? Escribinos al WhatsApp
            </Button>

          </div>

          {product.description && (
            <p className="max-w-2xl text-lg leading-relaxed text-[#9EAD82] lg:col-start-1">
              {product.description}
            </p>
          )}

        </section>

        <RelatedProducts product={product} />
      </Container>
    </main>
  );
}

export default ProductDetail;