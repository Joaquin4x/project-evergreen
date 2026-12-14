import { TrendingUp } from "lucide-react";

function ProfitCard({ revenue, costs }) {
  const profit = revenue - costs;

  const profitMargin =
    revenue > 0 ? Math.round((profit / revenue) * 100) : 0;

  const benefitPercentage =
    costs > 0 ? Math.round((profit / costs) * 100) : 0;

  return (
    <article className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-7">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C7A15A]">
            Rentabilidad
          </p>

          <h3 className="mt-3 text-xl font-bold">
            Ganancias y beneficios
          </h3>
        </div>

        <div className="rounded-2xl bg-[#C7A15A]/10 p-3 text-[#C7A15A]">
          <TrendingUp size={23} />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-[#101511] p-5">
          <p className="text-sm text-[#B8B3A7]">
            Margen de ganancia
          </p>

          <p className="mt-2 text-4xl font-bold text-[#C7A15A]">
            {profitMargin}%
          </p>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#293329]">
            <div
              className="h-full rounded-full bg-[#C7A15A] transition-all duration-700"
              style={{ width: `${profitMargin}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#101511] p-5">
          <p className="text-sm text-[#B8B3A7]">
            Beneficio sobre costo
          </p>

          <p className="mt-2 text-4xl font-bold text-emerald-400">
            {benefitPercentage}%
          </p>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#293329]">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-700"
              style={{ width: `${Math.min(benefitPercentage, 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <p className="text-[#7F877E]">Ingresos</p>
          <p className="mt-1 font-bold">
            ${revenue.toLocaleString("es-UY")}
          </p>
        </div>

        <div>
          <p className="text-[#7F877E]">Costos</p>
          <p className="mt-1 font-bold">
            ${costs.toLocaleString("es-UY")}
          </p>
        </div>

        <div>
          <p className="text-[#7F877E]">Ganancia</p>
          <p className="mt-1 font-bold text-[#C7A15A]">
            ${profit.toLocaleString("es-UY")}
          </p>
        </div>
      </div>
    </article>
  );
}

export default ProfitCard;