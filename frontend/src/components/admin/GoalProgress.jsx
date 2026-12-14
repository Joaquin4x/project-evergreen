import { Target } from "lucide-react";

function GoalProgress({
  current,
  goal,
  title = "Objetivo mensual",
}) {
  const percentage = Math.min(
    Math.round((current / goal) * 100),
    100
  );

  return (
    <article className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-7">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C7A15A]">
            Rendimiento
          </p>

          <h3 className="mt-3 text-xl font-bold">
            {title}
          </h3>
        </div>

        <div className="rounded-2xl bg-[#C7A15A]/10 p-3 text-[#C7A15A]">
          <Target size={22} />
        </div>
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-3xl font-bold">
            ${current.toLocaleString("es-UY")}
          </p>

          <p className="mt-2 text-sm text-[#B8B3A7]">
            de ${goal.toLocaleString("es-UY")}
          </p>
        </div>

        <span className="text-2xl font-bold text-[#C7A15A]">
          {percentage}%
        </span>
      </div>

      <div className="mt-6 h-3 overflow-hidden rounded-full bg-[#293329]">
        <div
          className="h-full rounded-full bg-[#C7A15A] transition-all duration-700"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-5 text-sm text-[#B8B3A7]">
        Faltan ${(goal - current).toLocaleString("es-UY")} para alcanzar
        el objetivo del mes.
      </p>
    </article>
  );
}

export default GoalProgress;