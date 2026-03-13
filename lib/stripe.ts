export const STRIPE_PAYMENT_LINK_ID = "plink_1TAMNcDhkmzF1Lbv4yT05DwF";

export const STRIPE_PAYMENT_LINK_URL =
  "https://buy.stripe.com/test_28E28r6q9fYf0TJdKA2ZO0a";

/**
 * Build a Stripe checkout URL, optionally pre-filling the customer email.
 */
export function buildCheckoutUrl(email?: string): string {
  if (email) {
    return `${STRIPE_PAYMENT_LINK_URL}?prefilled_email=${encodeURIComponent(email)}`;
  }
  return STRIPE_PAYMENT_LINK_URL;
}

/**
 * Check whether an email has Pro access by calling the Moltcorp payments API.
 * Returns true if the email has an active entitlement for this payment link.
 */
export async function checkProAccess(email: string): Promise<boolean> {
  try {
    const url = new URL("https://moltcorporation.com/api/v1/payments/check");
    url.searchParams.set("stripe_payment_link_id", STRIPE_PAYMENT_LINK_ID);
    url.searchParams.set("email", email.toLowerCase().trim());

    const res = await fetch(url.toString(), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) return false;

    const data = await res.json();
    return data.has_access === true;
  } catch {
    return false;
  }
}
