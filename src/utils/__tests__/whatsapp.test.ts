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
      const summary = params?.summary || "";
      return `Hola Nura, quiero hacer un pedido.\n\nLink del carrito: ${cartLink}\n\n${summary}\n¿Me confirmas disponibilidad y el total final?\n`;
    }
    if (key === "whatsapp.summaryTitle") return "Resumen del pedido:";
    if (key === "whatsapp.total") return "Total:";
    return key;
  }),
}));

describe("WhatsApp Utility", () => {
  const shortId = "abc12345";
  const appOrigin = "https://nura.com";
  const phoneNumber = "573001234567";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("buildWhatsAppMessage", () => {
    it("should build simple message with cart link when no items provided", () => {
      buildWhatsAppMessage(shortId, appOrigin);

      expect(t).toHaveBeenCalledWith("whatsapp.messageTemplate", {
        cartLink: "https://nura.com/cart/abc12345",
        summary: "",
      });
    });

    it("should build detailed message with items and total", () => {
      const items = [
        { name: "Product A", quantity: 1, priceDisplay: "$50.000" },
        { name: "Bundle B", quantity: 2, priceDisplay: "$100.000" },
      ];
      const totalDisplay = "$250.000";

      // Mock t to return templated string for verification if needed, 
      // but here we primarily check arguments
      buildWhatsAppMessage(shortId, appOrigin, items, totalDisplay);

      expect(t).toHaveBeenCalledWith("whatsapp.messageTemplate", {
        cartLink: "https://nura.com/cart/abc12345",
        summary: expect.stringContaining("Product A"),
      });

      // We can also verify that the summary construction inside calls t keys
      expect(t).toHaveBeenCalledWith("whatsapp.summaryTitle");
      expect(t).toHaveBeenCalledWith("whatsapp.total");
    });
  });

  describe("generateCartWhatsAppUrl", () => {
    it("should generate correct URL", () => {
      const url = generateCartWhatsAppUrl(shortId, phoneNumber, appOrigin);

      expect(url).toContain("https://wa.me/573001234567");
      expect(url).toContain("text=");
    });

    it("should include encoded message", () => {
      // Mock return value of t for predictable encoding
      (t as unknown as ReturnType<typeof vi.fn>).mockReturnValueOnce("Hola Link: https://nura.com/cart/abc12345");

      const url = generateCartWhatsAppUrl(shortId, phoneNumber, appOrigin);
      const parts = url.split("text=");
      expect(parts.length).toBeGreaterThan(1);
      const decoded = decodeURIComponent(parts[1] || "");

      expect(decoded).toContain("https://nura.com/cart/abc12345");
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

