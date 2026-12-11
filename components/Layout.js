/**
 * Shared content rail for every primary screen.
 * Left edge is set globally via --pad-content-left on .shell;
 * variants only change max-width, never the starting x-position.
 */
export default function Layout({
  as: Comp = "div",
  variant = "standard",
  className = "",
  children,
  ...props
}) {
  const variantClass =
    variant === "tool"
      ? "layout--tool"
      : variant === "landing"
        ? "layout--landing"
        : variant === "sheet"
          ? "layout--sheet"
          : "layout--standard";

  return (
    <Comp
      className={["layout", variantClass, className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </Comp>
  );
}
