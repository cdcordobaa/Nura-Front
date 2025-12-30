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
export function buildWhatsAppMessage(shortId: string, appOrigin: string): string {
  const cartLink = `${appOrigin}/cart/${shortId}`;
  
  return t("whatsapp.messageTemplate", { cartLink });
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
 */
export function generateCartWhatsAppUrl(
  shortId: string,
  phoneNumber: string,
  appOrigin: string
): string {
  const message = buildWhatsAppMessage(shortId, appOrigin);
  return generateWhatsAppUrl(phoneNumber, message);
}

