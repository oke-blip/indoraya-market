"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { useMockDataStore } from "@/lib/stores/mockDataStore";
import { useCartStore } from "@/lib/stores/cartStore";
import { formatRp, getApplicableTier } from "@/lib/utils/pricing";
import {
  buildProductMap,
  sumQtyByProduct,
  getMOQViolations,
  calculateSubtotal,
  sumItemCount,
} from "@/lib/utils/cart";

export default function CheckoutPage() {
  const router = useRouter();
  const role = useAuthStore((s) => s.role);
  const products = useMockDataStore((s) => s.products);
  const branches = useMockDataStore((s) => s.branches);

  const lines = useCartStore((s) => s.lines);
  const cartLines = React.useMemo(() => Object.values(lines), [lines]);
  const userAddresses = useCartStore((s) => s.userAddresses);
  const placeOrder = useCartStore((s) => s.placeOrder);

  const productById = useMemo(() => buildProductMap(products), [products]);
  const totalQtyByProduct = useMemo(() => sumQtyByProduct(cartLines), [cartLines]);

  const moqViolations = useMemo(() => {
    if (role !== "B2B_MASTER") return [];
    return getMOQViolations(productById, totalQtyByProduct, false);
  }, [role, productById, totalQtyByProduct]);

  const subtotal = useMemo(
    () =>
      calculateSubtotal(
        cartLines,
        productById,
        totalQtyByProduct,
        role === "B2B_MASTER" ? "B2B_MASTER" : "B2C"
      ),
    [cartLines, productById, role, totalQtyByProduct]
  );
  const itemCount = useMemo(() => sumItemCount(cartLines), [cartLines]);

  const [selectedAddressId, setSelectedAddressId] = useState(
    userAddresses[0]?.id ?? "addr_rumah"
  );
  const [deliveryMethod, setDeliveryMethod] = useState<
    "standard_courier" | "instant_delivery" | "pickup_branch"
  >("standard_courier");
  const [paymentMethod, setPaymentMethod] = useState<
    "bca_va" | "gopay_qris" | "tempo_14"
  >(role === "B2B_MASTER" ? "tempo_14" : "bca_va");
  const [pickupBranchId, setPickupBranchId] = useState(
    branches[0]?.id ?? "gudang_pusat"
  );

  const distanceKm = 15;
  const instantFee = 22000;
  const shippingFee = useMemo(() => {
    if (cartLines.length === 0) return 0;
    if (deliveryMethod === "pickup_branch") return 0;
    if (deliveryMethod === "instant_delivery") return instantFee;
    return 18000 + itemCount * 1500;
  }, [cartLines.length, deliveryMethod, instantFee, itemCount]);
  const grandTotal = subtotal + shippingFee;

  const selectedAddress = userAddresses.find((a) => a.id === selectedAddressId);
  const disablePlaceOrder = cartLines.length === 0 || moqViolations.length > 0;

  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F9FAFB]">
      <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Checkout</h1>
          <p className="mt-1 text-sm text-slate-600">
            Lengkapi alamat, pengiriman, dan pembayaran sebelum membuat pesanan.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Alamat Pengiriman</h2>
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Change Address
                </button>
              </div>
              <div className="space-y-3">
                {userAddresses.map((addr) => (
                  <label
                    key={addr.id}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 hover:border-[#00FF00]/40"
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                    />
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{addr.label}</div>
                      <div className="text-xs text-slate-500">
                        {addr.recipient} • {addr.phone}
                      </div>
                      <div className="mt-1 text-sm text-slate-600">{addr.fullAddress}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-slate-900">Metode Pengiriman</h2>
              <div className="space-y-3">
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === "standard_courier"}
                    onChange={() => setDeliveryMethod("standard_courier")}
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Standard Courier</div>
                    <div className="text-xs text-slate-500">Estimasi 2-3 hari kerja</div>
                  </div>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === "instant_delivery"}
                    onChange={() => setDeliveryMethod("instant_delivery")}
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Instant Delivery</div>
                    <div className="text-xs text-slate-500">
                      Simulasi jarak {distanceKm} km • Fee Rp {formatRp(instantFee)}
                    </div>
                  </div>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === "pickup_branch"}
                    onChange={() => setDeliveryMethod("pickup_branch")}
                  />
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-slate-900">Pickup at Branch (O2O)</div>
                    <select
                      value={pickupBranchId}
                      onChange={(e) => setPickupBranchId(e.target.value)}
                      disabled={deliveryMethod !== "pickup_branch"}
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#00FF00]/30 disabled:opacity-60"
                    >
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-slate-900">Metode Pembayaran</h2>
              <div className="space-y-3">
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "bca_va"}
                    onChange={() => setPaymentMethod("bca_va")}
                  />
                  <div className="text-sm font-semibold text-slate-900">BCA Virtual Account</div>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "gopay_qris"}
                    onChange={() => setPaymentMethod("gopay_qris")}
                  />
                  <div className="text-sm font-semibold text-slate-900">GoPay/QRIS</div>
                </label>
                {role === "B2B_MASTER" ? (
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#00FF00]/45 bg-[#00FF00]/10 p-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "tempo_14"}
                      onChange={() => setPaymentMethod("tempo_14")}
                    />
                    <div className="text-sm font-semibold text-slate-900">
                      Tempo 14 Hari (Pay Later)
                    </div>
                  </label>
                ) : null}
              </div>
            </div>

            {role === "B2B_MASTER" && moqViolations.length > 0 ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                MOQ belum terpenuhi. Periksa kuantitas produk di keranjang sebelum melanjutkan.
              </div>
            ) : null}
          </div>

          <aside className="h-fit rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-slate-900">Ringkasan Pesanan</h2>
            <div className="mt-4 space-y-3">
              {cartLines.map((line) => {
                const product = productById.get(line.productId);
                if (!product) return null;
                const unitPrice =
                  role === "B2B_MASTER"
                    ? getApplicableTier(
                        product.price_tiers,
                        totalQtyByProduct[line.productId] ?? 0
                      ).price
                    : product.price_b2c;
                return (
                  <div
                    key={`${line.productId}::${line.variantId ?? "all"}`}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <div>
                      <div className="font-medium text-slate-800">{product.name}</div>
                      <div className="text-xs text-slate-500">{line.quantity} pcs</div>
                    </div>
                    <div className="font-semibold text-slate-800">
                      Rp {formatRp(line.quantity * unitPrice)}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-semibold">Rp {formatRp(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Biaya Kirim</span>
                <span className="font-semibold">Rp {formatRp(shippingFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-900">Grand Total</span>
                <span className="text-lg font-bold text-slate-900">
                  Rp {formatRp(grandTotal)}
                </span>
              </div>
            </div>

            {selectedAddress ? (
              <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                Dikirim ke: <span className="font-semibold">{selectedAddress.label}</span>
              </div>
            ) : null}

            <button
              type="button"
              disabled={disablePlaceOrder}
              onClick={() => {
                if (disablePlaceOrder) return;
                const orderId = placeOrder({
                  addressId: selectedAddressId,
                  deliveryMethod,
                  pickupBranchId:
                    deliveryMethod === "pickup_branch" ? pickupBranchId : undefined,
                  paymentMethod,
                  shippingFee,
                  subtotal,
                  grandTotal,
                });
                router.push(`/checkout/success?orderId=${encodeURIComponent(orderId)}`);
              }}
              className="mt-5 w-full rounded-xl bg-[#00FF00] px-5 py-3.5 text-base font-bold text-black transition-colors hover:bg-[#00DD00] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Buat Pesanan
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}

