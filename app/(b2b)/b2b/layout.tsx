import { B2BSidebar } from "@/components/navigation/b2b-sidebar";

export default function B2BLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[260px_1fr]">
      <B2BSidebar />
      <main className="bg-slate-100 p-4 md:p-8">{children}</main>
    </div>
  );
}
