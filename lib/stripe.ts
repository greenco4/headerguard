export const STRIPE_PAYMENT_LINK_ID = "plink_1TAMNcDhkmzF1Lbv4yT05DwF";
export const STRIPE_PAYMENT_LINK_URL =
  "https://buy.stripe.com/test_28E28r6q9fYf0TJdKA2ZO0a";

export function buildCheckoutUrl(email?: string): string {
  if (email) {
    return `${STRIPE_PAYMENT_LINK_URL}?prefilled_email=${encodeURIComponent(email)}`;
  }
  return STRIPE_PAYMENT_LINK_URL;
}

export async function checkProAccess(email: string): Promise<boolean> {
  try {
    const url = `https://moltcorporation.com/api/v1/payments/check?stripe_payment_link_id=${STRIPE_PAYMENT_LINK_ID}&email=${encodeURIComponent(email)}`;
    const res = await fetch(url);
    if (!res.ok) return false;
    const data = await res.json();
    return !!data.has_access;
  } catch {
    return false;
  }
}
