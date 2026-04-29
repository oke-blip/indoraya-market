# Module 03: B2B Smart Dashboard & Analytics

## 1. Objective
Build the main landing page for authenticated `B2B_MASTER` users. This dashboard acts as a business intelligence tool for resellers, helping them decide what to stock up on based on sales velocity and profit margins.

## 2. UI/UX Layout
- **Structure:** Implement a Sidebar Layout (Sidebar on the left for navigation, Main Content area on the right).
- **Sidebar Links:** Overview, Top Sales, High Margin Picks, New Arrivals, Order History, Settings.
- **Main Content:** A clean, data-dense view utilizing Cards, Grids, and Tables suitable for wholesale buyers.

## 3. Product Mock Data Structure (JSON)
Create a robust array of mock products in your state management. The data must include fields for calculating margins and simulating multi-location stock.

```json
[
  {
    "id": "prod_001",
    "sku": "TG-IP15-CLR",
    "name": "Tempered Glass iPhone 15 Clear",
    "category": "Screen Protector",
    "image_url": "/images/placeholder.jpg",
    "price_b2c": 50000,
    "price_b2b": 25000,
    "margin_percentage": 50, 
    "sales_volume_30d": 1250,
    "date_added": "2026-03-20T10:00:00Z",
    "stock": {
      "gudang_pusat": 5000,
      "cabang_roxy": 250,
      "cabang_cempaka": 100
    }
  },
  {
    "id": "prod_002",
    "sku": "CBL-PD-100W",
    "name": "Type-C to Type-C PD 100W Braided Cable",
    "category": "Cable",
    "image_url": "/images/placeholder.jpg",
    "price_b2c": 120000,
    "price_b2b": 45000,
    "margin_percentage": 62.5,
    "sales_volume_30d": 840,
    "date_added": "2026-02-15T10:00:00Z",
    "stock": {
      "gudang_pusat": 2000,
      "cabang_roxy": 500,
      "cabang_cempaka": 0
    }
  }
]
```

## 4. Core Features & Data Logic (Frontend Sorting)
The dashboard should feature 3 main sections (can be horizontal scrollable rows or grid blocks). Use Javascript array methods (`.sort()`, `.filter()`) on the mock data to populate these sections:

- **Section A: Top Sales (Trending)**
  - Logic: Sort the mock data array descending by `sales_volume_30d`.
  - UI Goal: Show resellers what items are moving fast in the market.
- **Section B: High Margin Picks (Max Profit)**
  - Logic: Sort the mock data array descending by `margin_percentage`.
  - UI Goal: Highlight cheap-to-buy, high-retail-price items to entice bulk purchases.
- **Section C: New Arrivals**
  - Logic: Sort the mock data array descending by `date_added`.
  - UI Goal: Keep reseller inventory up-to-date with the latest gadgets/accessories.

## 5. Bulk Add-to-Cart Interaction
Instead of a simple "Add to Cart" button, EVERY product card in the B2B Dashboard must feature:
- A numeric input field (Qty) with increment/decrement buttons.
- A "Bulk Add" button. 
- *Action:* When clicked, dispatch an action to the Cart State saving the product ID and the specific bulk quantity.