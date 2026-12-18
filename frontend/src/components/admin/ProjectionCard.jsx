import { TrendingUp, CalendarRange } from "lucide-react";

function ProjectionCard({
  currentRevenue,
  projectedRevenue,
  daysElapsed,
  daysInMonth,
  previousMonthRevenue,
}) {
  const averagePerDay = currentRevenue / daysElapsed;

  const projectedGrowth =
    previousMonthRevenue > 0
      ? Math.round(((projectedRevenue - previousMonthRevenue) / previousMonthRevenue) * 100)
      : null;

  const progress = Math.min(
    Math.round((daysElapsed / daysInMonth) * 100),
    100
  );

  return (
    <article className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C7A15A]">
            Proyección
          </p>

          <h3 className="mt-3 text-xl font-bold">
            Cierre estimado del mes
          </h3>
        </div>

        <div className="rounded-2xl bg-[#C7A15A]/10 p-3 text-[#C7A15A]">
          <TrendingUp size={23} />
        </div>
      </div>

      <div className="mt-8">
        <p className="text-sm text-[#B8B3A7]">
          Facturación proyectada
        </p>

        <p className="mt-2 text-4xl font-bold text-[#F3EFE6]">
          ${projectedRevenue.toLocaleString("es-UY")}
        </p>

        {projectedGrowth !== null && (
          <div
            className={`mt-4 inline-flex rounded-full px-4 py-2 text-sm font-bold ${
              projectedGrowth < 0 ? "bg-red-400/10 text-red-400" : "bg-emerald-400/10 text-emerald-400"
            }`}
          >
            {projectedGrowth > 0 ? "+" : ""}
            {projectedGrowth}% frente al mes anterior
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-[#101511] p-5">
          <p className="text-sm text-[#7F877E]">
            Promedio diario
          </p>

          <p className="mt-2 text-2xl font-bold">
            ${Math.round(averagePerDay).toLocaleString("es-UY")}
          </p>
        </div>

        <div className="rounded-2xl bg-[#101511] p-5">
          <p className="text-sm text-[#7F877E]">
            Facturación actual
          </p>

          <p className="mt-2 text-2xl font-bold text-[#C7A15A]">
            ${Math.round(currentRevenue).toLocaleString("es-UY")}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-[#B8B3A7]">
            <CalendarRange size={17} />
            Avance del mes
          </div>

          <span className="font-bold text-[#C7A15A]">
            {daysElapsed}/{daysInMonth} días
          </span>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#293329]">
          <div
            className="h-full rounded-full bg-[#C7A15A] transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </article>
  );
}

export default ProjectionCard;