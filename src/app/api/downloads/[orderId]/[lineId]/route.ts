import { NextRequest, NextResponse } from "next/server";
import { invariant } from "ts-invariant";

export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ orderId: string; lineId: string }> }
) {
	try {
		const { orderId, lineId } = await params;
		const SALEOR_API_URL = process.env.NEXT_PUBLIC_SALEOR_API_URL;

		invariant(SALEOR_API_URL, "Missing SALEOR_API_URL");

		// Query to get order details and verify it's paid
		const query = `
			query GetOrderLine($orderId: ID!) {
				order(id: $orderId) {
					id
					isPaid
					chargeStatus
					authorizeStatus
					isShippingRequired
					lines {
						id
						productName
						variantName
						variant {
							id
							metadata {
								key
								value
							}
							product {
								metadata {
									key
									value
								}
							}
						}
					}
				}
			}
		`;

		const response = await fetch(SALEOR_API_URL, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				query,
				variables: { orderId },
			}),
		});

		if (!response.ok) {
			throw new Error("Failed to fetch order");
		}

		const { data, errors } = await response.json();

		if (errors || !data?.order) {
			return NextResponse.json({ error: "Order not found" }, { status: 404 });
		}

		const order = data.order;

		// Verify order is paid
		const isPaid =
			order.isPaid || order.chargeStatus === "FULL" || order.authorizeStatus === "FULL";

		if (!isPaid) {
			return NextResponse.json({ error: "Order not paid" }, { status: 403 });
		}

		// Find the requested line
		const line = order.lines.find((l: any) => l.id === lineId);

		if (!line) {
			return NextResponse.json({ error: "Product not found" }, { status: 404 });
		}

		// Get download URL from product metadata
		// In Saleor, you should store the download URL in product or variant metadata
		const downloadUrl = getDownloadUrl(line);

		if (!downloadUrl) {
			return NextResponse.json(
				{ error: "Download not available for this product" },
				{ status: 404 }
			);
		}

		// Log download for tracking
		console.log(`Download requested: Order ${orderId}, Line ${lineId}, URL: ${downloadUrl}`);

		// Return download information
		return NextResponse.json({
			downloadUrl,
			fileName: `${line.productName}-${line.variantName || "digital"}.zip`,
			productName: line.productName,
			variantName: line.variantName,
		});
	} catch (error) {
		console.error("Download error:", error);
		return NextResponse.json({ error: "Internal server error" }, { status: 500 });
	}
}

/**
 * Extract download URL from product/variant metadata
 * The metadata should have a key like "download_url" or "file_url"
 */
function getDownloadUrl(line: any): string | null {
	// Check variant metadata first
	const variantMetadata = line.variant?.metadata || [];
	const variantDownload = variantMetadata.find(
		(m: any) => m.key === "download_url" || m.key === "file_url"
	);

	if (variantDownload?.value) {
		return variantDownload.value;
	}

	// Check product metadata
	const productMetadata = line.variant?.product?.metadata || [];
	const productDownload = productMetadata.find(
		(m: any) => m.key === "download_url" || m.key === "file_url"
	);

	if (productDownload?.value) {
		return productDownload.value;
	}

	// If no metadata found, you could:
	// 1. Generate a signed URL to your storage (S3, Google Cloud Storage, etc.)
	// 2. Return a default URL pattern like: `https://yourdomain.com/files/${line.variant.id}.zip`
	// 3. Use Saleor's media storage

	// For now, return null if no URL configured
	return null;
}
