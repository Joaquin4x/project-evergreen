import { Link } from "react-router-dom";
import Button from "../ui/Button";
import Badge from "../ui/Badge";

function ProductCard({ product }) {
  const { id, image, title, description, weight, price, bestseller } = product;
  const displayPrice = price ?? product.sizes?.[0]?.price;
  const displayWeight = weight ?? product.sizes?.[0]?.label;
  return (
    <Link to={`/producto/${id}`} className="block">
      <article
        className="
          group
          h-full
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
        <div className="overflow-hidden">
          <img
            src={image}
            alt={title}
            className="
              h-48
              w-full
              object-cover
              transition-transform
              duration-500
              group-hover:scale-105
            "
          />
        </div>

        <div className="p-5">
          {bestseller && <Badge>Más vendido</Badge>}

          <h3 className="mt-4 text-xl font-bold text-[#F3EFE6]">{title}</h3>

          <p className="mt-2 text-gray-400">{displayWeight}</p>

          <div className="mt-8 flex items-end justify-between gap-4">
            <span className="text-2xl font-bold">${displayPrice}</span>
            <Button className="px-5 py-3 text-sm">Ver producto</Button>
          </div>
        </div>
      </article>
    </Link>
  );
}

export default ProductCard;
