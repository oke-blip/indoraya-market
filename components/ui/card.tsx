import type { ReactNode } from "react";

export function Card({
  title,
  children,
  className,
}: {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={[
        "rounded-xl border border-slate-200 bg-white p-4 shadow-sm",
        className ?? "",
      ].join(" ")}
    >
      {title ? (
        <div className="mb-3 text-base font-semibold text-slate-900">{title}</div>
      ) : null}
      {children}
    </div>
  );
}

