function Button({
  children,
  variant = "primary",
  onClick,
  type = "button",
  className = "",
  href,
  target,
}) {
  const variants = {
    primary: "bg-[#C7A15A] text-[#101511] hover:opacity-90",
    secondary:
      "border border-[#C7A15A] text-[#C7A15A] hover:bg-[#C7A15A] hover:text-[#101511]",
    whatsapp: "bg-[#25D366] text-white hover:opacity-90",
  };

  const classes = `
    inline-flex
    items-center
    justify-center
    gap-2
    px-6
    py-3
    rounded-lg
    font-semibold
    transition-all
    duration-300
    cursor-pointer
    ${variants[variant]}
    ${className}
  `;

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={target === "_blank" ? "noopener noreferrer" : undefined}
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={classes}
    >
      {children}
    </button>
  );
}

export default Button;