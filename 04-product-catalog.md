# Module 04: Product Catalog & Tiered Pricing

## 1. Objective
Establish the frontend logic for displaying the product catalog, handling B2B tiered pricing based on quantity, and visualizing multi-branch stock availability for O2O (Online-to-Offline) fulfillment.

## 2. Mock Data Extension (Tiered Pricing)
Extend the product JSON structure to include a `price_tiers` array and detailed `variants`.

```json
{
  "id": "prod_003",
  "sku": "CASE-IP15-SLCN",
  "name": "Silicone Case iPhone 15",
  "price_b2c": 75000,
  "stock": { "gudang_pusat": 1000, "cabang_roxy": 150 },
  "variants": [
    { "id": "v1", "name": "Black", "stock": 500 },
    { "id": "v2", "name": "Navy Blue", "stock": 300 },
    { "id": "v3", "name": "Red", "stock": 350 }
  ],
  "price_tiers": [
    { "min_qty": 1, "price": 40000 },
    { "min_qty": 50, "price": 35000 },
    { "min_qty": 100, "price": 30000 }
  ]
}
```

## 3. Tiered Pricing Logic (Dynamic Calculation)
- **B2C View:** Ignore `price_tiers`. Always display and calculate the cart using `price_b2c`.
- **B2B View:** Do not use `price_b2c`. Instead, use the `price_tiers` array.
  - Implement a `useEffect` or computed function that listens to the `quantity` input.
  - As the user types a higher quantity, dynamically find the applicable tier and update the "Unit Price" and "Subtotal" on the screen in real-time.
  - Example: If user inputs 60, system uses the tier `{ "min_qty": 50, "price": 35000 }`.

## 4. B2B Variant Matrix (Bulk Order UI)
- **Problem:** Wholesale buyers don't want to select a color, add to cart, then select another color. 
- **Solution (UI Rule):** On the Product Detail Page for `B2B_MASTER` users, render a "Variant Matrix Table".
- **Matrix Layout:** - Column 1: Variant Name (e.g., Black, Navy Blue, Red).
  - Column 2: Available Stock (Combined from all branches).
  - Column 3: Qty Input Field (Default 0).
- **Action:** A single "Add All to Cart" button at the bottom of the table. The `Cart State` must calculate the total quantity across all variants of this product to determine the final Tiered Price.

## 5. Multi-Branch Stock Monitor
- On the Product Detail Page, add a "Check Stock Location" button or section.
- Display a progress bar or simple table showing how the total stock is distributed (e.g., Warehouse: 1000, Roxy Branch: 150).
- **Validation Rule:** The total requested quantity in the Variant Matrix cannot exceed the combined total stock available across all branches.