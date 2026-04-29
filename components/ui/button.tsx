import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary";

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
}) {
  const base =
    "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

  const styles =
    variant === "primary"
      ? "bg-brand-accent text-white hover:brightness-110 focus:ring-brand-accent"
      : "bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50 focus:ring-slate-300";

  return (
    <button className={[base, styles, className ?? ""].join(" ")} {...props}>
      {children}
    </button>
  );
}

