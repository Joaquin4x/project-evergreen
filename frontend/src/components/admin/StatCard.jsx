import {
  DollarSign,
  ShoppingBag,
  Receipt,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";

const icons = {
  "Ventas del mes": DollarSign,
  "Ganancia del mes": TrendingUp,
  "Pedidos del mes": ShoppingBag,
  "Ticket promedio": Receipt,
  "Stock bajo": TriangleAlert,
};

function StatCard({ stat }) {
  const Icon = icons[stat.title] ?? ShoppingBag;

  const isWarning = stat.type === "warning";
  const pillTone = isWarning
    ? "bg-red-400/10 text-red-400"
    : stat.type === "neutral"
      ? "bg-[#C7A15A]/10 text-[#C7A15A]"
      : "bg-emerald-400/10 text-emerald-400";

  return (
    <article
      className="
        rounded-3xl
        border
        border-[#C7A15A]/10
        bg-[#182018]
        p-6
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-[#C7A15A]/30
        hover:shadow-2xl
        hover:shadow-black/30
      "
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className={`
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-2xl
            ${
              isWarning
                ? "bg-red-400/10 text-red-400"
                : "bg-[#C7A15A]/10 text-[#C7A15A]"
            }
          `}
        >
          <Icon size={23} />
        </div>

        <span
          className={`
            rounded-full
            px-3
            py-1
            text-xs
            font-bold
            ${pillTone}
          `}
        >
          {stat.change}
        </span>
      </div>

      <p className="mt-7 text-sm font-medium text-[#B8B3A7]">
        {stat.title}
      </p>

      <h3 className="mt-2 text-3xl font-bold text-[#F3EFE6]">
        {stat.value}
      </h3>

      <p className="mt-3 text-sm leading-relaxed text-[#7F877E]">
        {stat.description}
      </p>
    </article>
  );
}

export default StatCard;