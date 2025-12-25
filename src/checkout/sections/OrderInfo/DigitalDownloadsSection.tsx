"use client";

import { useState } from "react";
import { Section } from "./Section";
import { useOrder } from "@/checkout/hooks/useOrder";
import { DownloadIcon } from "lucide-react";

export const DigitalDownloadsSection = () => {
	const { order } = useOrder();
	const [downloadingIds, setDownloadingIds] = useState<Set<string>>(new Set());

	// Check if order is paid
	const isPaid = order.isPaid || order.chargeStatus === "FULL" || order.authorizeStatus === "FULL";

	// Filter digital products (products that don't require shipping)
	const digitalProducts = order.lines.filter((line) => {
		// In Saleor, digital products can be identified by product metadata or variant metadata
		// For now, we'll assume all products in an order with isShippingRequired: false are digital
		return order.isShippingRequired === false;
	});

	if (digitalProducts.length === 0 || !isPaid) {
		return null;
	}

	const handleDownload = async (lineId: string, productName: string, variantName?: string) => {
		setDownloadingIds((prev) => new Set(prev).add(lineId));

		try {
			// Call your download API endpoint
			const response = await fetch(`/api/downloads/${order.id}/${lineId}`, {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			});

			if (!response.ok) {
				throw new Error("Download failed");
			}

			// Get the download URL from response
			const { downloadUrl, fileName } = await response.json();

			// Create temporary link and trigger download
			const link = document.createElement("a");
			link.href = downloadUrl;
			link.download = fileName || `${productName}-${variantName || "digital"}.zip`;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
		} catch (error) {
			console.error("Download error:", error);
			alert("Failed to download file. Please contact support.");
		} finally {
			setDownloadingIds((prev) => {
				const newSet = new Set(prev);
				newSet.delete(lineId);
				return newSet;
			});
		}
	};

	return (
		<Section title="Digital Downloads">
			<div className="space-y-4">
				<p className="text-sm text-gray-600">
					Your payment has been confirmed. Download your digital products below:
				</p>
				<div className="space-y-3">
					{digitalProducts.map((line) => {
						const isDownloading = downloadingIds.has(line.id);
						const productName = line.productName || line.variant?.name || "Digital Product";
						const variantName = line.variantName;

						return (
							<div
								key={line.id}
								className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
							>
								<div className="flex items-center gap-3">
									{line.thumbnail?.url && (
										<img
											src={line.thumbnail.url}
											alt={line.thumbnail.alt || productName}
											className="h-12 w-12 rounded object-cover"
										/>
									)}
									<div>
										<p className="font-medium text-gray-900">{productName}</p>
										{variantName && <p className="text-sm text-gray-500">{variantName}</p>}
										{line.quantity > 1 && (
											<p className="text-xs text-gray-400">Quantity: {line.quantity}</p>
										)}
									</div>
								</div>
								<button
									onClick={() => handleDownload(line.id, productName, variantName)}
									disabled={isDownloading}
									className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-400"
								>
									<DownloadIcon className="h-4 w-4" />
									{isDownloading ? "Downloading..." : "Download"}
								</button>
							</div>
						);
					})}
				</div>
				<p className="text-xs text-gray-500">
					💡 Tip: Save these files to your computer. You can also access your downloads from your account
					orders page.
				</p>
			</div>
		</Section>
	);
};
