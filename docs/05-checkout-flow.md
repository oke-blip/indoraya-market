# Module 05: Checkout Flow & O2O Integration

## 1. Objective
Build the Cart review and Checkout flow, implementing Online-to-Offline (O2O) capabilities such as In-Store Pickup and Instant Delivery based on simulated distance.

## 2. Cart Review & Validation
Before proceeding to the checkout page, the Cart must validate the rules based on the user's role:
- **B2C Cart:** Standard review. Show retail subtotal.
- **B2B Cart:** - Show the dynamic wholesale subtotal based on the `price_tiers`.
  - **MOQ Validation:** If a product requires a Minimum Order Quantity (e.g., min 10 pcs), and the user only has 5, disable the "Proceed to Checkout" button and show a warning message ("Minimum 10 pcs required for wholesale price on this item").

## 3. Fulfillment Methods (Shipping vs. Pickup)
Create a UI step in the Checkout for "Delivery Method" with radio buttons:
- **Standard Shipping:** Flat rate or dummy calculation based on total items.
- **In-Store Pickup (O2O):** User selects a physical branch (e.g., "Gudang Pusat" or "Cabang Roxy"). Shipping fee becomes Rp 0.
- **Instant Delivery (GoSend/Grab):** Only appears if the simulated distance is under 40km.

## 4. Store Locator & Map Integration (Dummy)
When the user selects "In-Store Pickup" or "Instant Delivery":
- Render a Map UI Placeholder (can use an `iframe` of a Google Maps location in Central Jakarta, or a dummy image with a pin).
- Include a dropdown or list of INDORAYA branches.
- **Distance Simulation Logic:** Create a mock function `calculateDistance(userAddress, branchAddress)`. For this prototype, just hardcode a toggle or a mock response that returns `15 km` so the Instant Delivery option is triggered.
- **Instant Courier Fee Logic:** Base fee Rp 15.000 + (Rp 2.500 * distance in km).

## 5. Payment Options (Role-Based)
The final step is selecting the payment method. Render these conditionally based on the `User Role State`:
- **B2C Payment Options:**
  - Virtual Account (BCA, Mandiri, etc.)
  - E-Wallet (GoPay, OVO, QRIS)
- **B2B Payment Options:**
  - Include all B2C options.
  - **Manual Bank Transfer:** With a dummy UI to "Upload Proof of Transfer" (since wholesale totals can exceed e-wallet limits).
  - **Pay Later / Tempo (Term of Payment):** Add an option for "Invoice 14 Days" or "Invoice 30 Days". If selected, the order status becomes "Pending Payment - Terms".