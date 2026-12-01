import { OFFER_PRICE, LIST_PRICE } from "@/lib/config/offer";
import { TIERS, AI_MAX_REGENERATIONS } from "@/lib/config/pricing";
import en from "@/lib/messages/en.json";

export interface FaqItem {
  q: string;
  a: string;
}

/**
 * Returns FAQ items with dynamic placeholders populated from pricing and offer config.
 * Both the visible FaqSection and the FAQPage JSON-LD schema consume this helper,
 * ensuring visible content and structured data remain strictly identical.
 */
export function getFaqItems(): FaqItem[] {
  const plan = TIERS.standard;
  const replacements: Record<string, string> = {
    "{price}": String(OFFER_PRICE),
    "{listPrice}": String(LIST_PRICE),
    "{photos}": String(plan.photos),
    "{days}": String(plan.linkDays ?? 365),
    "{aiDrafts}": String(AI_MAX_REGENERATIONS),
  };

  return en.landing.faq.items.map((item) => {
    let q = item.q;
    let a = item.a;
    for (const [placeholder, value] of Object.entries(replacements)) {
      q = q.replaceAll(placeholder, value);
      a = a.replaceAll(placeholder, value);
    }
    return { q, a };
  });
}
