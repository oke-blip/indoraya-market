# Module 02: Routing and User Roles

## 1. Objective
Define the frontend authentication state, user roles, and routing logic to separate the B2C (Retail) and B2B (Wholesale/Master Dealer) experiences. 
Since there is no backend, this relies entirely on local state management (e.g., Zustand or React Context) and mock user data.

## 2. User Roles Definition
Create a global state for the User Session with the following role types:
- `GUEST`: Unauthenticated user. Can only browse the B2C catalog and see regular retail prices.
- `B2C_REGULAR`: Authenticated retail customer. Can checkout with regular prices and standard shipping.
- `B2B_MASTER`: Authenticated wholesale agent/reseller. Has exclusive access to the B2B Dashboard, tiered wholesale pricing, bulk ordering matrix, and analytics.

## 3. Mock Auth State Structure
Create a mock state object to simulate a logged-in user for testing purposes.

```json
{
  "isAuthenticated": true,
  "user": {
    "id": "u123",
    "name": "Toko Maju Jaya",
    "email": "dealer@majujaya.com",
    "role": "B2B_MASTER",
    "tierLevel": "Gold" 
  }
}

## 4. Routing Architecture
Implement frontend route protection (Route Guards) to prevent unauthorized access.

Public Routes (Accessible by GUEST and B2C_REGULAR):
/ : B2C Landing Page (Retail Banners, Flash Sales, Promo displays).

/login : Login page. Crucial: Include two dummy login buttons for rapid testing ("Login as B2C" and "Login as B2B").

/register : Registration page (Must include a checkbox/toggle for "Apply as Master Dealer").

/product/[id] : Standard product detail page showing retail prices and standard Add-to-Cart.

/cart : Standard B2C shopping cart.

Protected Routes (Accessible ONLY by B2B_MASTER):
/b2b/dashboard : The main analytics and ordering hub for resellers (Top Sales, Margin Picks).

/b2b/catalog : Bulk ordering interface with table layouts for fast input.

/b2b/cart : Specialized B2B cart showing Minimum Order Quantity (MOQ) validations and multi-location stock picking.

## 5. UI/UX Rules Based on Roles
Dynamic Navigation Bar: - If role === 'B2C_REGULAR' or GUEST, show the standard e-commerce navbar (Home, Categories, Standard Cart).

If role === 'B2B_MASTER', transform the navbar/header entirely. Display "Reseller Portal", the user's current tier status (e.g., Gold Member), and quick links to the B2B Dashboard.

Login Redirection Logic:

Upon clicking the dummy "Login as B2C" button, redirect to /.

Upon clicking the dummy "Login as B2B" button, redirect immediately to /b2b/dashboard.

