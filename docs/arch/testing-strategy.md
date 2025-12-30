# Lightweight Testing Strategy for E-Commerce

A practical, minimal-effort testing approach that focuses on what matters most: **critical business logic and user flows**.

---

## Project Notes (Nura / MVP Constraints)

This file contains general testing examples. In this project, the constitution overrides any conflicting example:

- **WhatsApp checkout only**: do not test payment gateway / Stripe flows in MVP.
- **No authentication**: do not write tests that assume user sessions, login, or auth middleware.
- **Spanish-first UX**: user-visible strings in the UI must be Colombian Spanish.
- **Live pricing**: cart totals must come from current DB prices (not cached client values).

For the project-specific, enforceable standard version of this doc, use:
- `docs/standards/testing-strategy.md`

---

## 🎯 Philosophy: Test Smart, Not Everything

**The 80/20 Rule:** 
- Test 20% of your code that handles 80% of critical functionality
- Focus on business logic and critical user paths
- Skip low-value tests (pure presentation, simple getters)

**What We Test:**
1. ✅ Business logic (calculations, validation)
2. ✅ Critical user flows (cart → WhatsApp checkout)
3. ✅ Data transformations
4. ✅ Store actions (state changes)

**What We Skip:**
1. ❌ Simple presentation components
2. ❌ Styling/CSS
3. ❌ Third-party libraries (Supabase client internals)
4. ❌ Trivial getters/setters

---

## 🛠️ Tools Setup (Minimal)

### Install Test Dependencies

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
npm install -D @vitest/ui # Optional: Visual test runner
```

### Configure Vitest

```javascript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData/**',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### Test Setup File

```typescript
// src/test/setup.ts
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock Supabase (no auth flows in MVP)
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
    storage: {
      from: vi.fn(),
    },
  },
}));

// Mock toast notifications
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));
```

### Package.json Scripts

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:watch": "vitest --watch"
  }
}
```

---

## 📊 Testing Priority Matrix

```
High Priority (Must Test)          Medium Priority (Should Test)       Low Priority (Nice to Have)
┌────────────────────────────┐    ┌────────────────────────────┐    ┌────────────────────────────┐
│ • Cart calculations        │    │ • Data models              │    │ • Simple presentation      │
│ • WhatsApp checkout link   │    │ • Filter logic             │    │ • Static content           │
│ • Live pricing logic       │    │ • Search functionality     │    │ • Layout components        │
│ • Order creation           │    │ • Product sorting          │    │                            │
│ • Stock management         │    │ • Wishlist actions         │    │                            │
│ • Price calculations       │    │                            │    │                            │
└────────────────────────────┘    └────────────────────────────┘    └────────────────────────────┘
     TEST THOROUGHLY                    TEST KEY SCENARIOS               TEST SPARINGLY
```

---

## 1️⃣ Testing Business Logic (Headless Hooks)

### Why This Matters Most
- Contains core business rules
- Easy to test (no UI dependencies)
- High impact if broken
- Fast to run

### Example: Cart Logic

```typescript
// hooks/business/useCart.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCart } from '@/hooks/business/useCart';
import { useCartStore } from '@/stores/useCartStore';

describe('useCart', () => {
  beforeEach(() => {
    // Reset store before each test
    useCartStore.setState({ items: [] });
  });

  it('should calculate subtotal correctly', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      useCartStore.getState().addItem(
        { id: '1', name: 'Product', priceInCents: 2999, isInStock: true },
        2
      );
      useCartStore.getState().addItem(
        { id: '2', name: 'Product 2', priceInCents: 1500, isInStock: true },
        1
      );
    });

    // 2 * $29.99 + 1 * $15.00 = $74.98
    expect(result.current.formattedSubtotal).toBe('$74.98');
  });

  it('should apply free shipping over $50', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      useCartStore.getState().addItem(
        { id: '1', name: 'Product', priceInCents: 6000, isInStock: true },
        1
      );
    });

    expect(result.current.formattedShipping).toBe('FREE');
    expect(result.current.qualifiesForFreeShipping).toBe(true);
  });

  it('should charge shipping under $50', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      useCartStore.getState().addItem(
        { id: '1', name: 'Product', priceInCents: 2999, isInStock: true },
        1
      );
    });

    expect(result.current.formattedShipping).toBe('$5.99');
    expect(result.current.qualifiesForFreeShipping).toBe(false);
  });

  it('should calculate tax correctly (8%)', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      useCartStore.getState().addItem(
        { id: '1', name: 'Product', priceInCents: 10000, isInStock: true }, // $100
        1
      );
    });

    // 8% of $100 = $8.00
    expect(result.current.formattedTax).toBe('$8.00');
  });

  it('should prevent checkout with out of stock items', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      useCartStore.getState().addItem(
        { id: '1', name: 'Product', priceInCents: 2999, isInStock: false },
        1
      );
    });

    expect(result.current.canCheckout).toBe(false);
    expect(result.current.validationMessages).toContain('Product is out of stock');
  });

  it('should prevent checkout with empty cart', () => {
    const { result } = renderHook(() => useCart());
    
    expect(result.current.isEmpty).toBe(true);
    expect(result.current.canCheckout).toBe(false);
  });
});
```

### Example: Product Card Logic

```typescript
// hooks/business/useProductCard.test.ts
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useProductCard } from '@/hooks/business/useProductCard';
import { toast } from 'sonner';

const mockProduct = {
  id: '1',
  name: 'Test Product',
  priceInCents: 2999,
  stock: 10,
  isInStock: true,
  isLowStock: false,
  imageUrl: '/test.jpg',
  category: 'test',
};

describe('useProductCard', () => {
  it('should format price correctly', () => {
    const { result } = renderHook(() => useProductCard({ product: mockProduct }));
    
    expect(result.current.formattedPrice).toBe('$29.99');
  });

  it('should prevent adding out of stock products', () => {
    const outOfStockProduct = { ...mockProduct, isInStock: false, stock: 0 };
    const { result } = renderHook(() => useProductCard({ product: outOfStockProduct }));
    
    act(() => {
      result.current.handleAddToCart();
    });

    expect(toast.error).toHaveBeenCalledWith('Product is out of stock');
    expect(result.current.canAddToCart).toBe(false);
  });

  it('should limit quantity to available stock', () => {
    const { result } = renderHook(() => useProductCard({ product: mockProduct }));
    
    act(() => {
      result.current.handleQuantityChange(20); // More than stock
    });

    expect(result.current.quantity).toBe(10); // Limited to stock
  });

  it('should reset quantity after adding to cart', () => {
    const { result } = renderHook(() => useProductCard({ product: mockProduct }));
    
    act(() => {
      result.current.handleQuantityChange(5);
      result.current.handleAddToCart();
    });

    expect(result.current.quantity).toBe(1); // Reset to 1
  });

  it('should show correct stock status', () => {
    const lowStockProduct = { ...mockProduct, stock: 3, isLowStock: true };
    const { result } = renderHook(() => useProductCard({ product: lowStockProduct }));
    
    expect(result.current.stockStatus).toBe('Only 3 left!');
  });
});
```

---

## 2️⃣ Testing Data Models

### Why This Matters
- Ensures data consistency
- Catches API schema changes
- Prevents display bugs

### Example: Product Model

```typescript
// models/productModel.test.ts
import { describe, it, expect } from 'vitest';
import { mapApiProductToViewModel, createProductModel } from '@/models/productModel';

describe('Product Model', () => {
  describe('mapApiProductToViewModel', () => {
    it('should transform API response correctly', () => {
      const apiProduct = {
        id: '123',
        name: 'Test Product',
        price_cents: 2999,
        stock: 10,
        image_url: '/test.jpg',
        category: 'electronics',
      };

      const result = mapApiProductToViewModel(apiProduct);

      expect(result).toEqual({
        id: '123',
        name: 'Test Product',
        priceInCents: 2999,
        stock: 10,
        imageUrl: '/test.jpg',
        category: 'electronics',
        isInStock: true,
        isLowStock: false,
      });
    });

    it('should handle out of stock products', () => {
      const apiProduct = {
        id: '123',
        name: 'Test Product',
        price_cents: 2999,
        stock: 0,
        image_url: '/test.jpg',
        category: 'electronics',
      };

      const result = mapApiProductToViewModel(apiProduct);

      expect(result.isInStock).toBe(false);
      expect(result.isLowStock).toBe(false);
    });

    it('should detect low stock', () => {
      const apiProduct = {
        id: '123',
        name: 'Test Product',
        price_cents: 2999,
        stock: 3,
        image_url: '/test.jpg',
        category: 'electronics',
      };

      const result = mapApiProductToViewModel(apiProduct);

      expect(result.isInStock).toBe(true);
      expect(result.isLowStock).toBe(true);
    });

    it('should handle missing image URL', () => {
      const apiProduct = {
        id: '123',
        name: 'Test Product',
        price_cents: 2999,
        stock: 10,
        image_url: null,
        category: 'electronics',
      };

      const result = mapApiProductToViewModel(apiProduct);

      expect(result.imageUrl).toBe('/placeholder.png');
    });
  });

  describe('createProductModel', () => {
    it('should apply default values', () => {
      const result = createProductModel();

      expect(result.name).toBe('Untitled Product');
      expect(result.priceInCents).toBe(0);
      expect(result.imageUrl).toBe('/placeholder.png');
    });
  });
});
```

### Example: Price Model

```typescript
// models/priceModel.test.ts
import { describe, it, expect } from 'vitest';
import { createPriceModel } from '@/models/priceModel';

describe('Price Model', () => {
  it('should format regular price', () => {
    const price = createPriceModel({ priceInCents: 2999 });
    
    expect(price.displayPrice).toBe('$29.99');
    expect(price.isOnSale).toBe(false);
  });

  it('should handle sale prices', () => {
    const price = createPriceModel({ 
      priceInCents: 5000, 
      salePriceInCents: 3999 
    });
    
    expect(price.displayPrice).toBe('$50.00');
    expect(price.displaySalePrice).toBe('$39.99');
    expect(price.isOnSale).toBe(true);
  });

  it('should calculate discount percentage', () => {
    const price = createPriceModel({ 
      priceInCents: 10000, 
      salePriceInCents: 7500 
    });
    
    expect(price.discount).toBe(25); // 25% off
  });

  it('should calculate savings amount', () => {
    const price = createPriceModel({ 
      priceInCents: 10000, 
      salePriceInCents: 7500 
    });
    
    expect(price.savings).toBe('$25.00');
  });

  it('should calculate total for quantity', () => {
    const price = createPriceModel({ priceInCents: 2999 });
    
    const total = price.calculateTotal(3);
    
    expect(total).toBe('89.97');
  });
});
```

---

## 3️⃣ Testing Zustand Stores

### Why This Matters
- Ensures state updates correctly
- Validates business rules in actions
- Tests persistence

### Example: Cart Store

```typescript
// stores/useCartStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useCartStore } from '@/stores/useCartStore';

const mockProduct = {
  id: '1',
  name: 'Test Product',
  priceInCents: 2999,
  stock: 10,
  isInStock: true,
  isLowStock: false,
  imageUrl: '/test.jpg',
  category: 'test',
};

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('should add item to empty cart', () => {
    const { addItem, items } = useCartStore.getState();
    
    addItem(mockProduct, 2);
    
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0]).toEqual({
      product: mockProduct,
      quantity: 2,
    });
  });

  it('should increase quantity for existing item', () => {
    const { addItem } = useCartStore.getState();
    
    addItem(mockProduct, 2);
    addItem(mockProduct, 3);
    
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(5);
  });

  it('should remove item from cart', () => {
    const { addItem, removeItem } = useCartStore.getState();
    
    addItem(mockProduct, 2);
    removeItem(mockProduct.id);
    
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('should update item quantity', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    
    addItem(mockProduct, 2);
    updateQuantity(mockProduct.id, 5);
    
    expect(useCartStore.getState().items[0].quantity).toBe(5);
  });

  it('should remove item when quantity set to 0', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    
    addItem(mockProduct, 2);
    updateQuantity(mockProduct.id, 0);
    
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('should clear entire cart', () => {
    const { addItem, clearCart } = useCartStore.getState();
    
    addItem(mockProduct, 2);
    addItem({ ...mockProduct, id: '2' }, 1);
    
    clearCart();
    
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
```

---

## 4️⃣ Testing Critical Components

### When to Test Components
- ✅ Complex user interactions
- ✅ Critical business flows
- ✅ Error states that affect UX
- ❌ Simple presentational components

### Example: Add to Cart Button

```typescript
// components/products/AddToCartButton.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AddToCartButton } from '@/components/products/AddToCartButton';
import { useCartStore } from '@/stores/useCartStore';
import { toast } from 'sonner';

const mockProduct = {
  id: '1',
  name: 'Test Product',
  priceInCents: 2999,
  stock: 10,
  isInStock: true,
  isLowStock: false,
  imageUrl: '/test.jpg',
  category: 'test',
};

describe('AddToCartButton', () => {
  it('should display "Add to Cart" for in-stock products', () => {
    render(<AddToCartButton product={mockProduct} />);
    
    expect(screen.getByText('Add to Cart')).toBeInTheDocument();
  });

  it('should display "Out of Stock" for unavailable products', () => {
    const outOfStock = { ...mockProduct, isInStock: false };
    render(<AddToCartButton product={outOfStock} />);
    
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });

  it('should be disabled when out of stock', () => {
    const outOfStock = { ...mockProduct, isInStock: false };
    render(<AddToCartButton product={outOfStock} />);
    
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('should add product to cart on click', () => {
    const addItemSpy = vi.spyOn(useCartStore.getState(), 'addItem');
    
    render(<AddToCartButton product={mockProduct} />);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(addItemSpy).toHaveBeenCalledWith(mockProduct, 1);
    expect(toast.success).toHaveBeenCalledWith('Test Product added to cart');
  });
});
```

---

## 5️⃣ Integration Tests (Critical Flows)

### What to Test
- Add to cart → View cart → WhatsApp checkout
- Search → Filter → Add to cart

### Example: WhatsApp Checkout Flow

```typescript
// flows/checkout-whatsapp.test.tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { useCartStore } from '@/stores/useCartStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </BrowserRouter>
  );
}

describe('Checkout Flow', () => {
  beforeEach(() => {
    useCartStore.setState({
      items: [
        {
          product: {
            id: '1',
            name: 'Test Product',
            priceInCents: 2999,
            isInStock: true,
          },
          quantity: 2,
        },
      ],
    });
  });

  it('should display cart items in checkout', () => {
    render(<CheckoutPage />, { wrapper: Wrapper });
    
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    // Note: in this project amounts are COP (see i18n/currency standard).
  });

  it('should generate WhatsApp checkout link', async () => {
    render(<CheckoutPage />, { wrapper: Wrapper });

    // Example expectation: clicking the CTA produces a wa.me link containing the cart short_id.
    const button = screen.getByRole('button', { name: /whatsapp/i });
    fireEvent.click(button);

    await waitFor(() => {
      // Assert the link is present and well-formed for wa.me
      const link = screen.getByRole('link', { name: /wa\.me/i });
      expect(link).toHaveAttribute('href');
      expect(link.getAttribute('href')).toMatch(/wa\.me/);
    });
  });
});
```

---

## 6️⃣ Utility Functions Testing

### Example: Currency Utilities

```typescript
// utils/currency.test.ts
import { describe, it, expect } from 'vitest';
import { formatCurrency, centsToFormattedDollars } from '@/utils/currency';

describe('Currency Utils', () => {
  it('should format cents to dollars', () => {
    expect(formatCurrency(2999)).toBe('$29.99');
    expect(formatCurrency(10000)).toBe('$100.00');
    expect(formatCurrency(99)).toBe('$0.99');
  });

  it('should handle zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('should handle large amounts', () => {
    expect(formatCurrency(999999)).toBe('$9,999.99');
  });
});
```

---

## 📁 Test File Organization

```
src/
├── hooks/
│   ├── business/
│   │   ├── useCart.ts
│   │   ├── useCart.test.ts          ✅ Co-located tests
│   │   ├── useProductCard.ts
│   │   └── useProductCard.test.ts
│
├── stores/
│   ├── useCartStore.ts
│   └── useCartStore.test.ts         ✅ Co-located tests
│
├── models/
│   ├── productModel.ts
│   ├── productModel.test.ts
│   ├── priceModel.ts
│   └── priceModel.test.ts
│
├── components/
│   └── products/
│       ├── AddToCartButton.tsx
│       └── AddToCartButton.test.tsx
│
├── test/
│   ├── setup.ts                     # Test configuration
│   ├── helpers.tsx                  # Test utilities
│   └── mockData.ts                  # Shared test data
│
└── flows/                           # Integration tests
    ├── checkout.test.tsx
    └── productSearch.test.tsx
```

---

## 🎯 Testing Checklist

### Before Every Commit
```bash
npm test
```

### Before Every PR
```bash
npm run test:coverage
```

**Minimum Coverage Targets:**
- Business logic hooks: **80%+**
- Data models: **80%+**
- Store actions: **70%+**
- Components: **50%+** (only critical ones)
- Overall: **60%+**

---

## 🚀 Quick Test Templates

### Template: Hook Test

```typescript
// hooks/business/useYourHook.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useYourHook } from './useYourHook';

describe('useYourHook', () => {
  beforeEach(() => {
    // Reset state
  });

  it('should [expected behavior]', () => {
    const { result } = renderHook(() => useYourHook());
    
    act(() => {
      result.current.someAction();
    });

    expect(result.current.someValue).toBe(expectedValue);
  });
});
```

### Template: Model Test

```typescript
// models/yourModel.test.ts
import { describe, it, expect } from 'vitest';
import { mapApiToViewModel } from './yourModel';

describe('YourModel', () => {
  it('should transform data correctly', () => {
    const apiData = { /* mock API response */ };
    
    const result = mapApiToViewModel(apiData);
    
    expect(result).toEqual({ /* expected output */ });
  });
});
```

### Template: Store Test

```typescript
// stores/useYourStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useYourStore } from './useYourStore';

describe('useYourStore', () => {
  beforeEach(() => {
    useYourStore.setState({ /* reset to initial state */ });
  });

  it('should update state correctly', () => {
    const { someAction } = useYourStore.getState();
    
    someAction(newValue);
    
    expect(useYourStore.getState().someValue).toBe(expectedValue);
  });
});
```

---

## 🎓 Key Principles

1. **Test behavior, not implementation**
   - ✅ Test: "Adding item increases cart count"
   - ❌ Test: "setState was called with correct argument"

2. **Keep tests simple and readable**
   - Use descriptive test names
   - One assertion per test (when possible)
   - Avoid complex setup

3. **Test critical paths first**
   - Focus on what users actually do
   - Test edge cases that break the flow

4. **Make tests fast**
   - Mock external dependencies
   - Use in-memory stores
   - Skip UI rendering when possible

5. **Don't test third-party code**
   - Don't test React Query internals
   - Don't test Supabase client
   - Trust the libraries, test your code

---

## 🔧 Useful Test Helpers

```typescript
// test/helpers.tsx
import { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0,
      },
    },
  });
}

export function TestWrapper({ children }: { children: ReactNode }) {
  const queryClient = createTestQueryClient();

  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </BrowserRouter>
  );
}
```

```typescript
// test/mockData.ts
export const mockProduct = {
  id: '1',
  name: 'Test Product',
  priceInCents: 2999,
  stock: 10,
  isInStock: true,
  isLowStock: false,
  imageUrl: '/test.jpg',
  category: 'test',
};

export const mockCartItem = {
  product: mockProduct,
  quantity: 2,
};

export const mockUser = {
  id: '123',
  email: 'test@example.com',
  name: 'Test User',
};
```

---

## 📊 Measuring Success

### Run Tests Regularly

```bash
# During development
npm run test:watch

# Before commit
npm test

# Check coverage
npm run test:coverage
```

### Coverage Report

```
File                         | % Stmts | % Branch | % Funcs | % Lines
-----------------------------|---------|----------|---------|--------
hooks/business/useCart.ts    |   95.00 |    90.00 |  100.00 |   95.00
models/productModel.ts       |   85.00 |    80.00 |   90.00 |   85.00
stores/useCartStore.ts       |   80.00 |    75.00 |   85.00 |   80.00
-----------------------------|---------|----------|---------|--------
TOTAL                        |   75.00 |    70.00 |   80.00 |   75.00
```

---

## 🎯 Summary: What to Test

### Must Test (P0)
- ✅ Cart calculations (subtotal, tax, shipping, total)
- ✅ Checkout validation (email, address, payment)
- ✅ Price calculations (discounts, sale prices)
- ✅ Stock validation (prevent overselling)
- ✅ Order creation logic

### Should Test (P1)
- ✅ Data transformations (models)
- ✅ Filter/search logic
- ✅ Quantity controls
- ✅ Error states

### Nice to Have (P2)
- ✅ Wishlist actions
- ✅ Product sorting
- ✅ Visual components (optional)

### Skip
- ❌ Simple getters
- ❌ Pure CSS
- ❌ Third-party libraries
- ❌ Static content

---

**Remember:** A few well-written tests for critical paths are better than 100% coverage with brittle tests. Focus on what matters! 🎯