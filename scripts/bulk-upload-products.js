/**
 * Bulk Digital Product Upload Utility
 * 
 * This script allows you to upload multiple digital products to your Saleor backend at once.
 * 
 * Usage:
 *   1. Create a CSV or JSON file with your product data (see examples below)
 *   2. Set your SALEOR_API_URL and SALEOR_AUTH_TOKEN environment variables
 *   3. Run: node scripts/bulk-upload-products.js <path-to-file>
 * 
 * CSV Format Example:
 *   name,description,category,price,currency,sku,productType,downloadUrl
 *   "Digital Art Pack 1","Collection of digital artwork","Digital Downloads",29.99,USD,DIGI-ART-001,digital-product,https://yourdomain.com/files/art-pack-1.zip
 * 
 * JSON Format Example:
 *   [
 *     {
 *       "name": "Digital Art Pack 1",
 *       "description": "Collection of digital artwork",
 *       "category": "Digital Downloads",
 *       "price": 29.99,
 *       "currency": "USD",
 *       "sku": "DIGI-ART-001",
 *       "productType": "digital-product",
 *       "downloadUrl": "https://yourdomain.com/files/art-pack-1.zip"
 *     }
 *   ]
 */

const fs = require('fs');
const path = require('path');

const SALEOR_API_URL = process.env.SALEOR_API_URL || process.env.NEXT_PUBLIC_SALEOR_API_URL;
const SALEOR_AUTH_TOKEN = process.env.SALEOR_AUTH_TOKEN || process.env.SALEOR_APP_TOKEN;

if (!SALEOR_API_URL) {
  console.error('Error: SALEOR_API_URL environment variable is required');
  process.exit(1);
}

if (!SALEOR_AUTH_TOKEN) {
  console.error('Error: SALEOR_AUTH_TOKEN environment variable is required');
  console.log('You can get this token from your Saleor dashboard under Apps or Settings');
  process.exit(1);
}

// GraphQL mutation to create a product
const CREATE_PRODUCT_MUTATION = `
  mutation CreateProduct($input: ProductCreateInput!) {
    productCreate(input: $input) {
      product {
        id
        name
        slug
      }
      errors {
        field
        message
        code
      }
    }
  }
`;

// GraphQL mutation to create a product variant
const CREATE_VARIANT_MUTATION = `
  mutation CreateVariant($input: ProductVariantCreateInput!) {
    productVariantCreate(input: $input) {
      productVariant {
        id
        sku
        name
      }
      errors {
        field
        message
        code
      }
    }
  }
`;

async function makeGraphQLRequest(query, variables) {
  const response = await fetch(SALEOR_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SALEOR_AUTH_TOKEN}`,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return await response.json();
}

async function createProduct(productData) {
  console.log(`Creating product: ${productData.name}...`);

  const input = {
    name: productData.name,
    description: productData.description || '',
    productType: productData.productType || 'digital-product',
    category: productData.category,
    slug: productData.slug || productData.name.toLowerCase().replace(/\s+/g, '-'),
  };

  const result = await makeGraphQLRequest(CREATE_PRODUCT_MUTATION, { input });

  if (result.errors || result.data.productCreate.errors.length > 0) {
    console.error(`Failed to create product ${productData.name}:`, result.errors || result.data.productCreate.errors);
    return null;
  }

  const product = result.data.productCreate.product;
  console.log(`✓ Product created: ${product.name} (ID: ${product.id})`);

  // Create variant
  if (productData.sku || productData.price) {
    await createVariant(product.id, {
      sku: productData.sku,
      price: productData.price,
      currency: productData.currency || 'USD',
      downloadUrl: productData.downloadUrl,
    });
  }

  return product;
}

async function createVariant(productId, variantData) {
  console.log(`  Creating variant for product...`);

  const input = {
    product: productId,
    sku: variantData.sku,
    ...(variantData.price && {
      channelListings: [
        {
          channelId: 'Q2hhbm5lbDox', // Default channel - you may need to adjust this
          price: variantData.price,
          costPrice: variantData.costPrice || variantData.price * 0.5,
        }
      ]
    }),
  };

  const result = await makeGraphQLRequest(CREATE_VARIANT_MUTATION, { input });

  if (result.errors || result.data.productVariantCreate.errors.length > 0) {
    console.error(`  Failed to create variant:`, result.errors || result.data.productVariantCreate.errors);
    return null;
  }

  const variant = result.data.productVariantCreate.productVariant;
  console.log(`  ✓ Variant created (SKU: ${variantData.sku})`);

  // Add download URL as metadata if provided
  if (variantData.downloadUrl) {
    await addMetadataToVariant(variant.id, 'download_url', variantData.downloadUrl);
  }

  return variant;
}

async function addMetadataToVariant(variantId, key, value) {
  const mutation = `
    mutation UpdateVariantMetadata($id: ID!, $input: [MetadataInput!]!) {
      updateMetadata(id: $id, input: $input) {
        item {
          ... on ProductVariant {
            id
          }
        }
        errors {
          field
          message
        }
      }
    }
  `;

  const result = await makeGraphQLRequest(mutation, {
    id: variantId,
    input: [{ key, value }]
  });

  if (result.errors || result.data.updateMetadata.errors.length > 0) {
    console.error(`  Warning: Failed to add download URL metadata`);
  } else {
    console.log(`  ✓ Download URL added to variant`);
  }
}

function parseCSV(content) {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const products = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    const product = {};
    headers.forEach((header, index) => {
      product[header] = values[index];
    });
    
    // Convert price to number
    if (product.price) {
      product.price = parseFloat(product.price);
    }
    
    products.push(product);
  }

  return products;
}

async function bulkUploadProducts(filePath) {
  console.log(`\n📦 Bulk Product Upload Tool\n`);
  console.log(`Reading file: ${filePath}\n`);

  if (!fs.existsSync(filePath)) {
    console.error(`Error: File not found: ${filePath}`);
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const ext = path.extname(filePath).toLowerCase();

  let products;
  if (ext === '.json') {
    products = JSON.parse(content);
  } else if (ext === '.csv') {
    products = parseCSV(content);
  } else {
    console.error('Error: Unsupported file format. Use .json or .csv');
    process.exit(1);
  }

  if (!Array.isArray(products) || products.length === 0) {
    console.error('Error: No products found in file');
    process.exit(1);
  }

  console.log(`Found ${products.length} products to upload\n`);

  let successCount = 0;
  let failCount = 0;

  for (const productData of products) {
    try {
      const result = await createProduct(productData);
      if (result) {
        successCount++;
      } else {
        failCount++;
      }
    } catch (error) {
      console.error(`Error uploading product ${productData.name}:`, error.message);
      failCount++;
    }
    console.log(''); // Empty line between products
  }

  console.log(`\n✅ Upload complete!`);
  console.log(`   Success: ${successCount}`);
  console.log(`   Failed: ${failCount}`);
}

// Main execution
const filePath = process.argv[2];

if (!filePath) {
  console.log('Usage: node bulk-upload-products.js <path-to-file>');
  console.log('\nSupported formats: .json, .csv');
  console.log('\nExample:');
  console.log('  node scripts/bulk-upload-products.js products.csv');
  console.log('  node scripts/bulk-upload-products.js products.json');
  process.exit(1);
}

bulkUploadProducts(filePath);
