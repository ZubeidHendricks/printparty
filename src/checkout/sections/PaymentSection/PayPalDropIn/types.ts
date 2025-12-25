export const paypalGatewayId = "saleor.payments.paypal";

export interface PayPalConfig {
	id: typeof paypalGatewayId;
	name: string;
	config: {
		field: string;
		value: string;
	}[];
}
