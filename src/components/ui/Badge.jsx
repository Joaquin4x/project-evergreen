function Badge({
  children,
  variant = "gold",
}) {

  const variants = {

    gold:
      "bg-[#C7A15A] text-[#101511]",

    green:
      "bg-[#56613A] text-white",

    danger:
      "bg-red-600 text-white"

  }

  return (

    <span
      className={`
        px-3
        py-1
        rounded-full
        text-sm
        font-semibold
        ${variants[variant]}
      `}
    >

      {children}

    </span>

  );

}

export default Badge;