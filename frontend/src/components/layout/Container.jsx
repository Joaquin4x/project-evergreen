function Container({ children, className = "" }) {
  return (
    <div className={`mx-auto w-full max-w-[1500px] px-6 lg:px-10 xl:px-14 ${className}`}>
      {children}
    </div>
  );
}

export default Container;