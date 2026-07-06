import Button from "../ui/Button";
import Badge from "../ui/Badge";

function ProductCard({

  image,
  title,
  weight,
  price,
  bestseller

}) {

  return (

    <article
      className="
        rounded-xl
        overflow-hidden
        bg-[#182018]
        shadow-lg
      "
    >

      <img
        src={image}
        alt={title}
        className="
          w-full
          h-60
          object-cover
        "
      />

      <div className="p-5">

        {bestseller && (

          <Badge>

            Más vendido

          </Badge>

        )}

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

        <div
          className="
            flex
            justify-between
            items-center
            mt-6
          "
        >

          <span
            className="
              text-2xl
              font-bold
            "
          >

            ${price}

          </span>

          <Button>

            Agregar

          </Button>

        </div>

      </div>

    </article>

  );

}

export default ProductCard;