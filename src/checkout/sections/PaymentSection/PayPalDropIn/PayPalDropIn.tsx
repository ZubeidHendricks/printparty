"use client";

import { useEffect, useRef, useState } from "react";
import { useCheckout } from "@/checkout/hooks/useCheckout";
import { type PayPalConfig } from "./types";

interface PayPalDropInProps {
	config: PayPalConfig;
}

export const PayPalDropIn = ({ config }: PayPalDropInProps) => {
	const { checkout } = useCheckout();
	const paypalRef = useRef<HTMLDivElement>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const loadPayPalScript = async () => {
			try {
				const clientIdConfig = config.config.find((c) => c.field === "client_id");
				const clientId = clientIdConfig?.value;

				if (!clientId) {
					setError("PayPal client ID not configured");
					setLoading(false);
					return;
				}

				// Load PayPal SDK
				const script = document.createElement("script");
				script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=${checkout.totalPrice?.gross.currency || "USD"}`;
				script.async = true;
				script.onload = () => {
					setLoading(false);
					initializePayPal();
				};
				script.onerror = () => {
					setError("Failed to load PayPal SDK");
					setLoading(false);
				};
				document.body.appendChild(script);

				return () => {
					document.body.removeChild(script);
				};
			} catch (err) {
				setError("Error initializing PayPal");
				setLoading(false);
			}
		};

		const initializePayPal = () => {
			if (!paypalRef.current || !window.paypal) return;

			window.paypal
				.Buttons({
					createOrder: (data: any, actions: any) => {
						return actions.order.create({
							purchase_units: [
								{
									amount: {
										value: checkout.totalPrice?.gross.amount.toString() || "0",
										currency_code: checkout.totalPrice?.gross.currency || "USD",
									},
								},
							],
						});
					},
					onApprove: async (data: any, actions: any) => {
						const order = await actions.order.capture();
						console.log("PayPal payment successful:", order);
						// Handle successful payment
					},
					onError: (err: any) => {
						console.error("PayPal error:", err);
						setError("Payment failed. Please try again.");
					},
				})
				.render(paypalRef.current);
		};

		loadPayPalScript();
	}, [config, checkout]);

	if (error) {
		return (
			<div className="rounded-md bg-red-50 p-4">
				<p className="text-sm text-red-800">{error}</p>
			</div>
		);
	}

	return (
		<div className="py-4">
			<h3 className="mb-4 text-lg font-medium">PayPal</h3>
			{loading && (
				<div className="flex items-center justify-center py-8">
					<p className="text-sm text-gray-500">Loading PayPal...</p>
				</div>
			)}
			<div ref={paypalRef} />
		</div>
	);
};

declare global {
	interface Window {
		paypal?: any;
	}
}
