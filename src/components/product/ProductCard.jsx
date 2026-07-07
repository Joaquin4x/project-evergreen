import Button from "../ui/Button";
import Badge from "../ui/Badge";

function ProductCard({ image, title, description, weight, price, bestseller }) {
  return (
    <article
      className="
  group
  rounded-2xl
  overflow-hidden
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
  w-full
  h-48
  object-cover
  transition-transform
  duration-500
  group-hover:scale-105
"
        />
      </div>
      <div className="p-5">
        {bestseller && <Badge>Más vendido</Badge>}

        <h3
          className="
            text-xl
            font-bold
            mt-4
          "
        >
          {title}
        </h3>

        <p
          className="
            text-gray-400
            mt-2
          "
        >
          {weight}
        </p>
    <p className="mt-3 text-sm text-[#B8B3A7] leading-relaxed">
  {description}
    </p>
        <div className="mt-8 flex items-end justify-between gap-4">
          <span className="text-2xl font-bold text-[#F3EFE6]">${price}</span>

          <Button className="px-5 py-3 text-sm">Agregar</Button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
