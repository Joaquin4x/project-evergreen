function Button({
  children,
  variant = "primary",
  onClick,
  type = "button",
  className = "",
}) {
  const variants = {
    primary: "bg-[#C7A15A] text-[#101511] hover:scale-105 shadow-lg shadow-[#C7A15A]/20 height: 56px",
    secondary:
      "border border-[#C7A15A] text-[#C7A15A] hover:bg-[#C7A15A]/10 hover:text-[#101511] height: 56px",
    whatsapp: "bg-[#25D366] text-white hover:opacity-90",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 cursor-pointer ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;