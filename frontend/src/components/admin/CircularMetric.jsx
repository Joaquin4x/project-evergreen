function CircularMetric({
  title,
  value,
  label,
  percentage,
  description,
}) {
  const safePercentage = Math.min(Math.max(percentage, 0), 100);

  return (
    <article className="rounded-3xl border border-[#C7A15A]/10 bg-[#182018] p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C7A15A]">
          Rentabilidad
        </p>

        <h3 className="mt-3 text-xl font-bold text-[#F3EFE6]">
          {title}
        </h3>
      </div>

      <div className="mt-8 flex justify-center">
        <div
          className="relative flex h-48 w-48 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(
              #C7A15A ${safePercentage * 3.6}deg,
              #293329 ${safePercentage * 3.6}deg
            )`,
          }}
        >
          <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-[#182018]">
            <span className="text-4xl font-bold text-[#F3EFE6]">
              {value}
            </span>

            <span className="mt-2 text-sm text-[#B8B3A7]">
              {label}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-7 text-center text-sm leading-relaxed text-[#B8B3A7]">
        {description}
      </p>
    </article>
  );
}

export default CircularMetric;