import { AdyenDropIn } from "./AdyenDropIn/AdyenDropIn";
import { adyenGatewayId } from "./AdyenDropIn/types";
import { DummyComponent } from "./DummyDropIn/dummyComponent";
import { dummyGatewayId } from "./DummyDropIn/types";
import { StripeComponent } from "./StripeV2DropIn/stripeComponent";
import { stripeV2GatewayId } from "./StripeV2DropIn/types";
import { PayPalDropIn } from "./PayPalDropIn/PayPalDropIn";
import { paypalGatewayId } from "./PayPalDropIn/types";
import { PayFastDropIn } from "./PayFastDropIn/PayFastDropIn";
import { payfastGatewayId } from "./PayFastDropIn/types";

export const paymentMethodToComponent = {
	[adyenGatewayId]: AdyenDropIn,
	[stripeV2GatewayId]: StripeComponent,
	[dummyGatewayId]: DummyComponent,
	[paypalGatewayId]: PayPalDropIn,
	[payfastGatewayId]: PayFastDropIn,
};
