const salesData = [
  { month: "Feb", value: 72000 },
  { month: "Mar", value: 84000 },
  { month: "Abr", value: 79000 },
  { month: "May", value: 103000 },
  { month: "Jun", value: 115000 },
  { month: "Jul", value: 128500 },
];

function SalesChart() {
  const maximum = Math.max(...salesData.map((item) => item.value));

  return (
    <article className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-7 lg:col-span-2">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C7A15A]">
            Evolución
          </p>

          <h3 className="mt-3 text-xl font-bold">
            Ventas de los últimos meses
          </h3>
        </div>

        <div className="rounded-full bg-emerald-400/10 px-4 py-2 text-sm font-bold text-emerald-400">
          +11,7% este mes
        </div>
      </div>

      <div className="mt-10 flex h-64 items-end justify-between gap-3 border-b border-[#C7A15A]/10">
        {salesData.map((item) => {
          const height = (item.value / maximum) * 100;

          return (
            <div
              key={item.month}
              className="group flex h-full flex-1 flex-col items-center justify-end"
            >
              <span className="mb-3 text-xs font-semibold text-[#B8B3A7] opacity-0 transition group-hover:opacity-100">
                ${item.value.toLocaleString("es-UY")}
              </span>

              <div
                className="w-full max-w-14 rounded-t-xl bg-[#56613A] transition-all duration-500 hover:bg-[#C7A15A]"
                style={{ height: `${height}%` }}
              />

              <span className="mt-3 pb-3 text-xs text-[#B8B3A7]">
                {item.month}
              </span>
            </div>
          );
        })}
      </div>
    </article>
  );
}

export default SalesChart;