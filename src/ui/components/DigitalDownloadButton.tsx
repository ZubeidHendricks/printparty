"use client";

import { useState } from "react";
import { DownloadIcon, CheckCircle2Icon } from "lucide-react";

interface DigitalDownloadButtonProps {
	orderId: string;
	lineId: string;
	productName: string;
	variantName?: string;
	isPaid: boolean;
}

export const DigitalDownloadButton = ({
	orderId,
	lineId,
	productName,
	variantName,
	isPaid,
}: DigitalDownloadButtonProps) => {
	const [isDownloading, setIsDownloading] = useState(false);
	const [downloadSuccess, setDownloadSuccess] = useState(false);

	const handleDownload = async () => {
		if (!isPaid) {
			alert("Payment must be completed before downloading");
			return;
		}

		setIsDownloading(true);
		setDownloadSuccess(false);

		try {
			const response = await fetch(`/api/downloads/${orderId}/${lineId}`, {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.error || "Download failed");
			}

			const { downloadUrl, fileName } = await response.json();

			// Create temporary link and trigger download
			const link = document.createElement("a");
			link.href = downloadUrl;
			link.download = fileName || `${productName}-${variantName || "digital"}.zip`;
			link.target = "_blank";
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);

			setDownloadSuccess(true);
			setTimeout(() => setDownloadSuccess(false), 3000);
		} catch (error) {
			console.error("Download error:", error);
			alert(error instanceof Error ? error.message : "Failed to download file. Please contact support.");
		} finally {
			setIsDownloading(false);
		}
	};

	if (!isPaid) {
		return (
			<button
				disabled
				className="flex items-center gap-2 rounded-md bg-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600"
			>
				Payment Pending
			</button>
		);
	}

	if (downloadSuccess) {
		return (
			<button
				disabled
				className="flex items-center gap-2 rounded-md bg-green-100 px-3 py-1.5 text-xs font-medium text-green-700"
			>
				<CheckCircle2Icon className="h-3 w-3" />
				Downloaded
			</button>
		);
	}

	return (
		<button
			onClick={handleDownload}
			disabled={isDownloading}
			className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:bg-blue-400"
		>
			<DownloadIcon className="h-3 w-3" />
			{isDownloading ? "Downloading..." : "Download"}
		</button>
	);
};
