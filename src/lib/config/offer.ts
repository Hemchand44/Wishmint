// ============================================================
// Birthday Film — Launch Offer Config
// SINGLE SOURCE OF TRUTH for offer pricing and discounts.
// ============================================================

export const LIST_PRICE = 299;
export const OFFER_PRICE = 149;
export const OFFER_LABEL = "Launch offer";
export const OFFER_ENDS_AT: string | null = null;
export const DISCOUNT_PERCENT = Math.round(((LIST_PRICE - OFFER_PRICE) / LIST_PRICE) * 100);