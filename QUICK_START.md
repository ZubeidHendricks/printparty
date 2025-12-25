# Quick Start - Digital Products Setup

## 1. Install PayPal SDK (Optional - for type safety)
```bash
npm install --save-dev @types/paypal-js
```

## 2. Regenerate GraphQL Types
```bash
pnpm run generate
```
This updates TypeScript types to include `isShippingRequired` on orders.

## 3. Configure Saleor Backend

### Create Digital Product Type:
- Dashboard → Configuration → Product Types → Add
- Name: "Digital Product"
- ❌ Uncheck "This product requires shipping"
- Save

### Add Payment Gateways:
- Dashboard → Configuration → Payment Methods
- Add PayPal: ID = `saleor.payments.paypal`
- Add PayFast: ID = `saleor.payments.payfast`

## 4. Bulk Upload Products

```bash
export SALEOR_API_URL="https://your-store.saleor.cloud/graphql/"
export SALEOR_AUTH_TOKEN="your-token-here"
node scripts/bulk-upload-products.js scripts/products-example.csv
```

## 5. Test

```bash
pnpm dev
```

Visit http://localhost:3000 and test checkout with:
- Digital products (no shipping)
- Physical products (with shipping)

## What Changed

✅ PayPal payment gateway added
✅ PayFast payment gateway added  
✅ Shipping auto-hidden for digital products
✅ Bulk product upload script created
✅ Order summary hides shipping cost for digital products

See `DIGITAL_PRODUCTS_SETUP.md` for detailed documentation.
