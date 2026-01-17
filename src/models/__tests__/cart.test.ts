import { describe, it, expect } from "vitest";
import {
  mapCartPublicToLine,
  extractCartMetadata,
  calculateCartTotal,
  type CartLine,
} from "../cart";
import type { Database } from "@/types/database";

type CartPublicRow = Database["public"]["Functions"]["get_cart_public"]["Returns"][0];

describe("Cart models", () => {
  describe("mapCartPublicToLine", () => {
    it("should map available item correctly", () => {
      const row: CartPublicRow = {
        cart_id: "cart-123",
        short_id: "abc123",
        status: "active",
        expires_at: "2025-12-31T23:59:59Z",
        item_type: "product",
        item_id: "prod-1",
        name: "Test Product",
        quantity: 2,
        unit_price_cents: 50000,
        line_total_cents: 100000,
        currency: "COP",
        is_available: true,
      };

      const line = mapCartPublicToLine(row);

      expect(line.itemType).toBe("product");
      expect(line.itemId).toBe("prod-1");
      expect(line.name).toBe("Test Product");
      expect(line.quantity).toBe(2);
      expect(line.unitPriceCents).toBe(50000);
      expect(line.lineTotalCents).toBe(100000);
      expect(line.isAvailable).toBe(true);
    });

    it("should map unavailable item correctly", () => {
      const row: CartPublicRow = {
        cart_id: "cart-123",
        short_id: "abc123",
        status: "active",
        expires_at: "2025-12-31T23:59:59Z",
        item_type: "product",
        item_id: "prod-2",
        name: "Out of Stock Product",
        quantity: 1,
        unit_price_cents: 30000,
        line_total_cents: 30000,
        currency: "COP",
        is_available: false,
      };

      const line = mapCartPublicToLine(row);

      expect(line.isAvailable).toBe(false);
      expect(line.itemId).toBe("prod-2");
    });

    it("should handle bundle items", () => {
      const row: CartPublicRow = {
        cart_id: "cart-123",
        short_id: "abc123",
        status: "active",
        expires_at: "2025-12-31T23:59:59Z",
        item_type: "bundle",
        item_id: "bundle-1",
        name: "Test Bundle",
        quantity: 1,
        unit_price_cents: 150000,
        line_total_cents: 150000,
        currency: "COP",
        is_available: true,
      };

      const line = mapCartPublicToLine(row);

      expect(line.itemType).toBe("bundle");
      expect(line.itemId).toBe("bundle-1");
      expect(line.isAvailable).toBe(true);
    });
  });

  describe("calculateCartTotal", () => {
    it("should sum all line totals", () => {
      const lines: CartLine[] = [
        {
          itemType: "product",
          itemId: "prod-1",
          name: "Product 1",
          quantity: 1,
          unitPriceCents: 50000,
          lineTotalCents: 50000,
          currency: "COP",
          isAvailable: true,
          priceDisplay: "$50.000",
          lineTotalDisplay: "$50.000",
        },
        {
          itemType: "product",
          itemId: "prod-2",
          name: "Product 2",
          quantity: 2,
          unitPriceCents: 30000,
          lineTotalCents: 60000,
          currency: "COP",
          isAvailable: true,
          priceDisplay: "$30.000",
          lineTotalDisplay: "$60.000",
        },
      ];

      const total = calculateCartTotal(lines);

      expect(total).toBe(110000);
    });

    it("should include unavailable items in total", () => {
      const lines: CartLine[] = [
        {
          itemType: "product",
          itemId: "prod-1",
          name: "Available Product",
          quantity: 1,
          unitPriceCents: 50000,
          lineTotalCents: 50000,
          currency: "COP",
          isAvailable: true,
          priceDisplay: "$50.000",
          lineTotalDisplay: "$50.000",
        },
        {
          itemType: "product",
          itemId: "prod-2",
          name: "Unavailable Product",
          quantity: 1,
          unitPriceCents: 30000,
          lineTotalCents: 30000,
          currency: "COP",
          isAvailable: false,
          priceDisplay: "$30.000",
          lineTotalDisplay: "$30.000",
        },
      ];

      const total = calculateCartTotal(lines);

      expect(total).toBe(80000);
    });
  });

  describe("cart availability blocking logic", () => {
    it("should detect when cart has unavailable items", () => {
      const lines: CartLine[] = [
        {
          itemType: "product",
          itemId: "prod-1",
          name: "Available",
          quantity: 1,
          unitPriceCents: 50000,
          lineTotalCents: 50000,
          currency: "COP",
          isAvailable: true,
          priceDisplay: "$50.000",
          lineTotalDisplay: "$50.000",
        },
        {
          itemType: "product",
          itemId: "prod-2",
          name: "Unavailable",
          quantity: 1,
          unitPriceCents: 30000,
          lineTotalCents: 30000,
          currency: "COP",
          isAvailable: false,
          priceDisplay: "$30.000",
          lineTotalDisplay: "$30.000",
        },
      ];

      const hasUnavailableItems = lines.some((line) => !line.isAvailable);

      expect(hasUnavailableItems).toBe(true);
    });

    it("should allow checkout when all items are available", () => {
      const lines: CartLine[] = [
        {
          itemType: "product",
          itemId: "prod-1",
          name: "Available 1",
          quantity: 1,
          unitPriceCents: 50000,
          lineTotalCents: 50000,
          currency: "COP",
          isAvailable: true,
          priceDisplay: "$50.000",
          lineTotalDisplay: "$50.000",
        },
        {
          itemType: "bundle",
          itemId: "bundle-1",
          name: "Available Bundle",
          quantity: 1,
          unitPriceCents: 150000,
          lineTotalCents: 150000,
          currency: "COP",
          isAvailable: true,
          priceDisplay: "$150.000",
          lineTotalDisplay: "$150.000",
        },
      ];

      const hasUnavailableItems = lines.some((line) => !line.isAvailable);

      expect(hasUnavailableItems).toBe(false);
    });

    it("should block checkout when any item is unavailable", () => {
      const lines: CartLine[] = [
        {
          itemType: "product",
          itemId: "prod-1",
          name: "Available",
          quantity: 1,
          unitPriceCents: 50000,
          lineTotalCents: 50000,
          currency: "COP",
          isAvailable: true,
          priceDisplay: "$50.000",
          lineTotalDisplay: "$50.000",
        },
        {
          itemType: "product",
          itemId: "prod-2",
          name: "Unavailable",
          quantity: 1,
          unitPriceCents: 30000,
          lineTotalCents: 30000,
          currency: "COP",
          isAvailable: false,
          priceDisplay: "$30.000",
          lineTotalDisplay: "$30.000",
        },
        {
          itemType: "bundle",
          itemId: "bundle-1",
          name: "Unavailable Bundle",
          quantity: 1,
          unitPriceCents: 100000,
          lineTotalCents: 100000,
          currency: "COP",
          isAvailable: false,
          priceDisplay: "$100.000",
          lineTotalDisplay: "$100.000",
        },
      ];

      const hasUnavailableItems = lines.some((line) => !line.isAvailable);

      expect(hasUnavailableItems).toBe(true);
    });
  });

  describe("extractCartMetadata", () => {
    it("should extract metadata from first row", () => {
      const rows: CartPublicRow[] = [
        {
          cart_id: "cart-123",
          short_id: "abc123",
          status: "active",
          expires_at: "2025-12-31T23:59:59Z",
          item_type: "product",
          item_id: "prod-1",
          name: "Product 1",
          quantity: 1,
          unit_price_cents: 50000,
          line_total_cents: 50000,
          currency: "COP",
          is_available: true,
        },
      ];

      const metadata = extractCartMetadata(rows);

      expect(metadata).toEqual({
        cartId: "cart-123",
        shortId: "abc123",
        status: "active",
        expiresAt: "2025-12-31T23:59:59Z",
      });
    });

    it("should return null for empty rows", () => {
      const metadata = extractCartMetadata([]);

      expect(metadata).toBeNull();
    });
  });
});



