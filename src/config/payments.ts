export interface PaymentProviderOption {
  id: string;
  name: string;
  docsNote: string;
}

export const SUPPORTED_PAYMENT_PROVIDERS: PaymentProviderOption[] = [
  {
    id: 'stripe',
    name: 'Stripe Payment Links / Checkout',
    docsNote: 'Set PAYMENT_PROVIDER=stripe and supply hosted checkout URLs plus webhook verification before activating paid tiers.',
  },
  {
    id: 'paddle',
    name: 'Paddle Billing',
    docsNote: 'Merchant-of-record checkout suited for global SaaS tax handling. Connect via verified server webhook to update Subscriptions.',
  },
  {
    id: 'lemonsqueezy',
    name: 'Lemon Squeezy',
    docsNote: 'Hosted checkout links with signed webhook events that write confirmed records to the Payments and Subscriptions sheets.',
  },
];

export function describePaymentState(configured: boolean, provider: string): string {
  if (!configured) {
    return 'No payment gateway is configured on this server. Plan upgrades cannot be charged online until a provider is connected and verified, or assigned manually by an administrator.';
  }
  const match = SUPPORTED_PAYMENT_PROVIDERS.find((p) => p.id === provider.toLowerCase());
  return `Configured to redirect paid checkout to ${match ? match.name : provider}. Subscriptions update only after verified server-side confirmation.`;
}
