export const payfastGatewayId = "saleor.payments.payfast";

export interface PayFastConfig {
	id: typeof payfastGatewayId;
	name: string;
	config: {
		field: string;
		value: string;
	}[];
}
