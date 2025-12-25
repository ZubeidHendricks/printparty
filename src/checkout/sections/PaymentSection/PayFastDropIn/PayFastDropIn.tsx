"use client";

import { useState } from "react";
import { useCheckout } from "@/checkout/hooks/useCheckout";
import { type PayFastConfig } from "./types";

interface PayFastDropInProps {
	config: PayFastConfig;
}

export const PayFastDropIn = ({ config }: PayFastDropInProps) => {
	const { checkout } = useCheckout();
	const [isProcessing, setIsProcessing] = useState(false);

	const handlePayFastPayment = async () => {
		setIsProcessing(true);

		try {
			const merchantIdConfig = config.config.find((c) => c.field === "merchant_id");
			const merchantKeyConfig = config.config.find((c) => c.field === "merchant_key");
			const passphraseConfig = config.config.find((c) => c.field === "passphrase");

			const merchantId = merchantIdConfig?.value;
			const merchantKey = merchantKeyConfig?.value;
			const passphrase = passphraseConfig?.value;

			if (!merchantId || !merchantKey) {
				throw new Error("PayFast merchant credentials not configured");
			}

			// Build PayFast payment data
			const paymentData = {
				merchant_id: merchantId,
				merchant_key: merchantKey,
				return_url: `${window.location.origin}/checkout/success`,
				cancel_url: `${window.location.origin}/checkout/cancel`,
				notify_url: `${window.location.origin}/api/payfast/notify`,
				amount: checkout.totalPrice?.gross.amount.toString() || "0",
				item_name: `Order ${checkout.id}`,
				passphrase: passphrase,
			};

			// Create form and submit to PayFast
			const form = document.createElement("form");
			form.method = "POST";
			form.action = "https://www.payfast.co.za/eng/process";

			Object.entries(paymentData).forEach(([key, value]) => {
				if (value) {
					const input = document.createElement("input");
					input.type = "hidden";
					input.name = key;
					input.value = value;
					form.appendChild(input);
				}
			});

			document.body.appendChild(form);
			form.submit();
		} catch (error) {
			console.error("PayFast error:", error);
			setIsProcessing(false);
		}
	};

	return (
		<div className="py-4">
			<h3 className="mb-4 text-lg font-medium">PayFast</h3>
			<p className="mb-4 text-sm text-gray-600">
				Click the button below to complete your payment securely via PayFast
			</p>
			<button
				type="button"
				onClick={handlePayFastPayment}
				disabled={isProcessing}
				className="w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
			>
				{isProcessing ? "Processing..." : "Pay with PayFast"}
			</button>
		</div>
	);
};
