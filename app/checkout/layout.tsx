import { PublicNavbar } from "@/components/navigation/public-navbar";

export default function CheckoutLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen">
      <PublicNavbar />
      {children}
    </div>
  );
}
