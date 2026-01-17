import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  buildWhatsAppMessage,
  generateWhatsAppUrl,
  generateCartWhatsAppUrl,
} from "../whatsapp";
import { t } from "@/i18n";

// Mock i18n
vi.mock("@/i18n", () => ({
  t: vi.fn((key: string, params?: Record<string, string>) => {
    if (key === "whatsapp.messageTemplate") {
      const cartLink = params?.cartLink || "{cartLink}";
      return `Hola Nura, quiero hacer un pedido.\n\nLink del carrito: ${cartLink}\n\n¿Me confirmas disponibilidad y el total final?\n`;
    }
    return key;
  }),
}));

describe("WhatsApp utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("buildWhatsAppMessage", () => {
    it("should build message with cart link in Spanish", () => {
      const shortId = "abc123";
      const appOrigin = "https://nura.com";

      const message = buildWhatsAppMessage(shortId, appOrigin);

      expect(message).toContain("Hola Nura");
      expect(message).toContain("quiero hacer un pedido");
      expect(message).toContain("https://nura.com/cart/abc123");
      expect(message).toContain("¿Me confirmas disponibilidad y el total final?");
      expect(t).toHaveBeenCalledWith("whatsapp.messageTemplate", {
        cartLink: "https://nura.com/cart/abc123",
      });
    });

    it("should handle different app origins", () => {
      const shortId = "xyz789";
      const appOrigin = "https://staging.nura.app";

      const message = buildWhatsAppMessage(shortId, appOrigin);

      expect(message).toContain("https://staging.nura.app/cart/xyz789");
    });

    it("should handle shortId with special characters", () => {
      const shortId = "a-b_c";
      const appOrigin = "https://nura.com";

      const message = buildWhatsAppMessage(shortId, appOrigin);

      expect(message).toContain("https://nura.com/cart/a-b_c");
    });
  });

  describe("generateWhatsAppUrl", () => {
    it("should encode message properly in URL", () => {
      const phoneNumber = "573001234567";
      const message = "Hola, quiero hacer un pedido.\n\nLink: https://nura.com/cart/abc123";

      const url = generateWhatsAppUrl(phoneNumber, message);

      expect(url).toContain("https://wa.me/573001234567");
      expect(url).toContain("text=");
      // Verify encoding: newlines should be encoded
      expect(url).toContain(encodeURIComponent("\n"));
      // Verify special characters are encoded
      expect(url).toContain(encodeURIComponent(":"));
    });

    it("should handle phone numbers with country code", () => {
      const phoneNumber = "573001234567";
      const message = "Test message";

      const url = generateWhatsAppUrl(phoneNumber, message);

      expect(url).toBe(
        `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`
      );
    });

    it("should encode Spanish characters correctly", () => {
      const phoneNumber = "573001234567";
      const message = "¿Me confirmas disponibilidad y el total final?";

      const url = generateWhatsAppUrl(phoneNumber, message);

      // Verify the URL contains the encoded message
      expect(url).toContain("text=");
      const textMatch = url.match(/text=([^&]+)/);
      expect(textMatch).toBeTruthy();
      if (textMatch) {
        const decodedMessage = decodeURIComponent(textMatch[1]);
        expect(decodedMessage).toBe(message);
        // Verify Spanish characters are preserved after encoding/decoding
        expect(decodedMessage).toContain("¿");
        expect(decodedMessage).toContain("disponibilidad");
      }
    });
  });

  describe("generateCartWhatsAppUrl", () => {
    it("should generate complete WhatsApp checkout URL", () => {
      const shortId = "abc123";
      const phoneNumber = "573001234567";
      const appOrigin = "https://nura.com";

      const url = generateCartWhatsAppUrl(shortId, phoneNumber, appOrigin);

      expect(url).toContain("https://wa.me/573001234567");
      expect(url).toContain("text=");
      // Verify the message contains the cart link
      const decodedUrl = decodeURIComponent(url);
      expect(decodedUrl).toContain("https://nura.com/cart/abc123");
      expect(decodedUrl).toContain("Hola Nura");
    });

    it("should properly encode the full Spanish message", () => {
      const shortId = "test123";
      const phoneNumber = "573001234567";
      const appOrigin = "https://nura.com";

      const url = generateCartWhatsAppUrl(shortId, phoneNumber, appOrigin);

      // Extract the text parameter
      const textMatch = url.match(/text=([^&]+)/);
      expect(textMatch).toBeTruthy();
      if (textMatch) {
        const decodedMessage = decodeURIComponent(textMatch[1]);
        expect(decodedMessage).toContain("Hola Nura");
        expect(decodedMessage).toContain("quiero hacer un pedido");
        expect(decodedMessage).toContain("https://nura.com/cart/test123");
        expect(decodedMessage).toContain("¿Me confirmas disponibilidad");
      }
    });

    it("should handle different phone number formats", () => {
      const shortId = "abc123";
      const phoneNumber = "573001234567";
      const appOrigin = "https://nura.com";

      const url = generateCartWhatsAppUrl(shortId, phoneNumber, appOrigin);

      expect(url).toContain("wa.me/573001234567");
    });
  });
});

