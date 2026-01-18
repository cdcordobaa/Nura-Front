import { t } from "@/i18n";

/**
 * WhatsApp utility for generating checkout links.
 * 
 * Layer: Utility (pure helpers)
 */

/**
 * Build WhatsApp checkout message in Colombian Spanish.
 * Uses i18n for message template (Article X).
 * 
 * @param shortId - Cart short_id
 * @param appOrigin - App origin URL (e.g., https://nura.com)
 */
interface CartItemRef {
  name: string;
  quantity: number;
  priceDisplay: string;
}

/**
 * Build WhatsApp checkout message in Colombian Spanish.
 * Uses i18n for message template (Article X).
 * 
 * @param shortId - Cart short_id
 * @param appOrigin - App origin URL (e.g., https://nura.com)
 * @param items - List of items in the cart
 * @param totalDisplay - Formatted total string
 */
export function buildWhatsAppMessage(
  shortId: string,
  appOrigin: string,
  items: CartItemRef[] = [],
  totalDisplay: string = ""
): string {
  const cartLink = `${appOrigin}/cart/${shortId}`;

  let summary = "";
  if (items.length > 0) {
    const lines = items.map(item => `- ${item.quantity}x ${item.name} (${item.priceDisplay})`);
    summary = `${t("whatsapp.summaryTitle")}\n${lines.join("\n")}\n\n${t("whatsapp.total")} ${totalDisplay}`;
  }

  return t("whatsapp.messageTemplate", { cartLink, summary });
}

/**
 * Generate WhatsApp wa.me URL with encoded message.
 * 
 * @param phoneNumber - WhatsApp phone number (format: country code + number, e.g., "573001234567")
 * @param message - Message to encode
 */
export function generateWhatsAppUrl(phoneNumber: string, message: string): string {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
}

/**
 * Generate WhatsApp checkout URL for a cart.
 * 
 * @param shortId - Cart short_id
 * @param phoneNumber - WhatsApp phone number
 * @param appOrigin - App origin URL
 * @param items - (Optional) List of items for detailed message
 * @param totalDisplay - (Optional) Total price string
 */
export function generateCartWhatsAppUrl(
  shortId: string,
  phoneNumber: string,
  appOrigin: string,
  items: CartItemRef[] = [],
  totalDisplay: string = ""
): string {
  const message = buildWhatsAppMessage(shortId, appOrigin, items, totalDisplay);
  return generateWhatsAppUrl(phoneNumber, message);
}

