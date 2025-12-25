# Bulk Product Upload & Digital Products Configuration

This guide covers the new features added to support digital products with PayPal and PayFast payment gateways.

## Features Added

### 1. PayPal Integration ✅
- PayPal payment gateway component added
- Supports direct PayPal payments during checkout
- Located in: `src/checkout/sections/PaymentSection/PayPalDropIn/`

### 2. PayFast Integration ✅ 
- PayFast payment gateway component for South African payments
- Redirects to PayFast for secure payment processing
- Located in: `src/checkout/sections/PaymentSection/PayFastDropIn/`

### 3. Automatic Shipping Removal ✅
- Shipping sections are automatically hidden for digital products
- When `isShippingRequired: false` on a checkout, shipping address and delivery methods are not shown
- Shipping cost line removed from order summary for digital products
- This is handled by Saleor based on product type

### 4. Bulk Product Upload Tool ✅
- Command-line utility to upload multiple products at once
- Supports both CSV and JSON formats
- Located in: `scripts/bulk-upload-products.js`

## Important: Regenerate GraphQL Types

After pulling these changes, you **must** regenerate the GraphQL types:

```bash
pnpm run generate
```

This will update the TypeScript types to include the new `isShippingRequired` field on orders.

## Setup Instructions

### Configure Payment Gateways in Saleor Backend

#### PayPal Setup:
1. Log into your Saleor Dashboard
2. Go to **Configuration → Payment Methods** (or Apps → Install from App Store)
3. Install/Configure PayPal gateway
4. The gateway ID should be: `saleor.payments.paypal`
5. Configure with your PayPal Client ID from your PayPal Developer account

**Getting PayPal Credentials:**
- Go to [PayPal Developer](https://developer.paypal.com/)
- Create an app to get your Client ID
- For testing, use Sandbox credentials
- For production, use Live credentials

#### PayFast Setup:
1. Log into your Saleor Dashboard
2. Go to **Configuration → Payment Methods** (or create custom app)
3. Create a PayFast gateway with ID: `saleor.payments.payfast`
4. Configure with:
   - `merchant_id`: Your PayFast Merchant ID
   - `merchant_key`: Your PayFast Merchant Key
   - `passphrase`: Your PayFast Passphrase (optional but recommended)

**Getting PayFast Credentials:**
- Sign up at [PayFast](https://www.payfast.co.za/)
- Go to Settings → Integration
- Copy your Merchant ID and Merchant Key
- Set a passphrase for added security

### Configure Digital Products

To create digital products without shipping:

1. In Saleor Dashboard, go to **Configuration → Product Types**
2. Create a new product type called "Digital Product" (or similar)
3. **Uncheck** "This product requires shipping"
4. Save the product type

When you create products with this product type, they will automatically have `isShippingRequired: false` and shipping will be hidden at checkout.

## Bulk Upload Products

### Using the Bulk Upload Script

#### 1. Set Environment Variables:

```bash
export SALEOR_API_URL="https://your-saleor-instance.com/graphql/"
export SALEOR_AUTH_TOKEN="your-auth-token-here"
```

You can get the auth token from:
- Saleor Dashboard → Apps → Create New App → Generate Token
- Or Dashboard → Configuration → Settings → Access Tokens

**Important:** The token must have permissions to:
- Create products
- Create product variants
- Manage catalog

#### 2. Prepare Your Product Data:

**Option 1: CSV Format** (see `scripts/products-example.csv`)
```csv
name,description,category,price,currency,sku,productType
"Digital Art Pack 1","Collection of digital artwork","Digital Downloads",29.99,USD,DIGI-ART-001,digital-product
```

**Option 2: JSON Format** (see `scripts/products-example.json`)
```json
[
  {
    "name": "Digital Art Pack 1",
    "description": "Collection of digital artwork",
    "category": "Digital Downloads",
    "price": 29.99,
    "currency": "USD",
    "sku": "DIGI-ART-001",
    "productType": "digital-product"
  }
]
```

#### 3. Run the Upload Script:

```bash
node scripts/bulk-upload-products.js products.csv
```

or

```bash
node scripts/bulk-upload-products.js products.json
```

### Product Data Fields

- **name** (required): Product name
- **description** (optional): Product description
- **category** (optional): Category slug or ID (must exist in Saleor)
- **price** (optional): Product price
- **currency** (optional): Currency code (default: USD)
- **sku** (optional): Stock keeping unit
- **productType** (optional): Product type slug (must exist in Saleor)
- **slug** (optional): URL slug (auto-generated from name if not provided)

## Testing the Implementation

### 1. Test Payment Gateways:

```bash
pnpm dev
```

Then:
1. Add a digital product to cart
2. Go to checkout
3. Verify that:
   - ✅ No shipping address fields appear
   - ✅ No delivery method selection appears
   - ✅ PayPal and/or PayFast payment options are visible
   - ✅ Shipping cost line is hidden in summary

### 2. Test with Physical Products:

1. Add a physical product (with shipping required) to cart
2. Verify that:
   - ✅ Shipping address fields appear
   - ✅ Delivery method selection appears
   - ✅ Shipping cost shows in summary

### 3. Test Bulk Upload:

```bash
# Using the example CSV
export SALEOR_API_URL="your-api-url"
export SALEOR_AUTH_TOKEN="your-token"
node scripts/bulk-upload-products.js scripts/products-example.csv
```

Check your Saleor dashboard to verify products were created.

## File Changes Made

### New Files:
```
src/checkout/sections/PaymentSection/
├── PayPalDropIn/
│   ├── PayPalDropIn.tsx         # PayPal integration component
│   └── types.ts                  # TypeScript types
├── PayFastDropIn/
│   ├── PayFastDropIn.tsx        # PayFast integration component
│   └── types.ts                  # TypeScript types
└── supportedPaymentApps.ts      # ✏️ UPDATED to include new gateways

scripts/
├── bulk-upload-products.js      # Bulk upload utility
├── products-example.csv          # Example CSV format
└── products-example.json         # Example JSON format

DIGITAL_PRODUCTS_SETUP.md         # This documentation
```

### Modified Files:
```
src/checkout/graphql/order.graphql
  - Added isShippingRequired field to OrderFragment

src/checkout/sections/Summary/Summary.tsx
  - Added isShippingRequired prop
  - Conditionally hide shipping cost for digital products

src/checkout/sections/PaymentSection/supportedPaymentApps.ts
  - Registered PayPal and PayFast payment components
```

## Payment Gateway Configuration Reference

### PayPal Configuration Fields in Saleor:
```json
{
  "id": "saleor.payments.paypal",
  "config": [
    {
      "field": "client_id",
      "value": "your-paypal-client-id"
    }
  ]
}
```

### PayFast Configuration Fields in Saleor:
```json
{
  "id": "saleor.payments.payfast",
  "config": [
    {
      "field": "merchant_id",
      "value": "your-merchant-id"
    },
    {
      "field": "merchant_key",
      "value": "your-merchant-key"
    },
    {
      "field": "passphrase",
      "value": "your-passphrase"
    }
  ]
}
```

## Troubleshooting

### Shipping still shows for digital products:
- ✅ Verify the product type has "This product requires shipping" **unchecked** in Saleor Dashboard
- ✅ Check that products are assigned to the correct product type
- ✅ Run `pnpm run generate` to regenerate GraphQL types
- ✅ Clear your browser cache and restart dev server

### Payment gateways don't appear:
- ✅ Verify gateway IDs match exactly: `saleor.payments.paypal` or `saleor.payments.payfast`
- ✅ Check that gateways are enabled in Saleor Dashboard
- ✅ Ensure your channel supports the payment methods
- ✅ Check browser console for errors

### Bulk upload fails:
- ✅ Verify `SALEOR_API_URL` ends with `/graphql/`
- ✅ Check that `SALEOR_AUTH_TOKEN` has correct permissions
- ✅ Ensure product type exists before upload (or use existing type)
- ✅ Ensure category exists in Saleor if specified
- ✅ Check Saleor logs for detailed error messages

### PayPal doesn't load:
- ✅ Check browser console for script loading errors
- ✅ Verify Client ID is correct
- ✅ Make sure you're using the right environment (sandbox vs live)
- ✅ Check that PayPal isn't blocked by ad blockers

### PayFast redirect fails:
- ✅ Verify merchant credentials are correct
- ✅ Check that return URLs are properly configured
- ✅ For testing, use PayFast sandbox environment
- ✅ Ensure your site is accessible from PayFast servers

## Notes

- The storefront uses Saleor's native `isShippingRequired` field to determine if shipping should be shown
- Payment gateway IDs must match exactly between storefront and Saleor backend
- For production, always use live/production API credentials (not sandbox/test)
- PayFast is primarily for South African merchants (ZAR currency)
- PayPal requires a PayPal Business account
- The bulk upload script can be extended to support images and other product attributes

## Next Steps

1. **Run GraphQL generation:** `pnpm run generate`
2. **Configure payment gateways** in your Saleor Dashboard
3. **Create digital product type** with shipping disabled
4. **Test the checkout flow** with both digital and physical products
5. **Customize payment components** if needed (styling, behavior)
6. **Set up webhook handlers** for payment notifications (PayPal IPN, PayFast ITN)

## Additional Resources

- [Saleor Documentation](https://docs.saleor.io/)
- [PayPal Developer Documentation](https://developer.paypal.com/docs/)
- [PayFast Integration Guide](https://developers.payfast.co.za/)
- [Saleor Payment Apps](https://docs.saleor.io/docs/3.x/developer/app-store/apps)

