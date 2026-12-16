import { Link } from "react-router-dom";
import Button from "../ui/Button";
import { listPrice } from "../../utils/productUnits";

const images = import.meta.glob(
  "../../assets/*",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

function getImageUrl(imageUrl) {
  if (!imageUrl) return null;

  // Si la BD tiene una URL completa
  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  // Ejemplo:
  // /images/MixPremium.jpg
  //        ↓
  // MixPremium.jpg
  const fileName = imageUrl.split("/").pop();

  // Buscar el archivo dentro de assets
  const imageKey = Object.keys(images).find(
    (key) => key.split("/").pop() === fileName
  );

  return imageKey ? images[imageKey] : null;
}

function ProductCard({ product }) {
  const {
    id,
    name,
    imageUrl,
    price,
  } = product;

  const shownPrice = listPrice({ ...product, price });

  const image = getImageUrl(imageUrl);

  return (
    <Link to={`/producto/${id}`} className="block">
      <article
        className="
          group
          flex
          h-[470px]
          flex-col
          overflow-hidden
          rounded-2xl
          bg-[#182018]
          shadow-lg
          shadow-black/30
          transition-all
          duration-300
          hover:-translate-y-2
          hover:shadow-2xl
          hover:shadow-[#C7A15A]/10
        "
      >
        <div className="h-48 overflow-hidden">
          {image ? (
            <img
              src={image}
              alt={name}
              className="
                h-full
                w-full
                object-cover
                transition-transform
                duration-500
                group-hover:scale-105
              "
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-[#222B22] text-gray-500">
              Imagen no disponible
            </div>
          )}
        </div>

        <div className="p-5">

          <h3 className="mt-4 text-xl font-bold text-[#F3EFE6]">
            {name}
          </h3>


          <div className="mt-8 flex items-end justify-between gap-4">

            <span className="text-2xl font-bold">
              {shownPrice.from && (
                <span className="mr-1 block text-xs font-normal uppercase tracking-wider text-[#B8B3A7]">
                  Desde
                </span>
              )}
              ${shownPrice.amount}
              {shownPrice.unit && (
                <span className="ml-1 text-sm font-normal text-[#B8B3A7]">
                  / {shownPrice.unit}
                </span>
              )}
            </span>

            <Button as="span" className="px-5 py-3 text-sm">
              Ver producto
            </Button>

          </div>

        </div>
      </article>
    </Link>
  );
}

export default ProductCard;