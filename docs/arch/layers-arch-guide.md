# Separation of Concerns: Data vs Presentation Guide

A comprehensive guide for maintaining clean separation between data logic and UI presentation in your Supabase e-commerce project.

---

## Project Notes (Nura / MVP Constraints)

This file contains **general examples**. In this project, the constitution overrides any conflicting example:

- **No authentication in MVP**: do not implement login/signup/password flows.
- **WhatsApp checkout only**: do not implement payment forms or Stripe-based checkout.
- **Spanish-first UI**: user-facing copy must be Colombian Spanish.
- **Cart live pricing**: totals must come from current DB prices (not cached client values).
- **TypeScript-first**: prefer `.ts`/`.tsx` for project code.

For the project-specific, enforceable standard version of these guidelines, use:
- `docs/standards/separation-of-concerns.md`

## 🎯 Core Principle

> **Data concerns** answer "WHAT and WHY"  
> **Presentation concerns** answer "HOW it looks"

**Golden Rule:** A component should do ONE thing well. Either handle data/logic OR handle presentation/styling, never both.

---

## 📊 The 3-Layer Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                          │
│  • Visual components (ProductCard, Button)                       │
│  • CSS/styling                                                   │
│  • Layout/composition                                            │
│  • User interactions (onClick handlers)                          │
│  ❌ NO business logic, NO data fetching, NO state management    │
└─────────────────────────────────────────────────────────────────┘
                              ▲ receives props
                              │
┌─────────────────────────────────────────────────────────────────┐
│                       BUSINESS LOGIC LAYER                       │
│  • Custom hooks (useProductCard, useCheckout)                    │
│  • Data transformations                                          │
│  • Validation logic                                              │
│  • Event handlers                                                │
│  ❌ NO JSX, NO styling, NO layout decisions                     │
└─────────────────────────────────────────────────────────────────┘
                              ▲ reads/writes
                              │
┌─────────────────────────────────────────────────────────────────┐
│                          DATA LAYER                              │
│  • Zustand stores (state)                                        │
│  • React Query hooks (server state)                              │
│  • Supabase services (API calls)                                 │
│  • Models (data transformation)                                  │
│  ❌ NO UI logic, NO rendering                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Layer 1: Data Layer (What to Store)

### Purpose
- Store and retrieve data
- Define data shapes
- Handle API communication
- Manage application state

### What Goes Here
- ✅ Zustand store definitions
- ✅ React Query hooks
- ✅ Supabase service calls
- ✅ Data models/transformers
- ✅ Type definitions

### What Doesn't Go Here
- ❌ UI logic
- ❌ Formatting for display
- ❌ Validation messages
- ❌ User interaction handlers

---

### Example: Product Data Layer

```typescript
// ─────────────────────────────────────────────────────────────
// 1. DATA MODEL (Pure data transformation)
// ─────────────────────────────────────────────────────────────
// models/productModel.ts

export interface Product {
  id: string;
  name: string;
  priceInCents: number;
  stock: number;
  imageUrl: string;
  category: string;
}

export interface ProductViewModel {
  id: string;
  name: string;
  priceInCents: number;
  stock: number;
  imageUrl: string;
  category: string;
  // Computed fields (but still just data)
  isInStock: boolean;
  isLowStock: boolean;
}

// Transform API response to view model
export function mapApiProductToViewModel(apiProduct: any): ProductViewModel {
  return {
    id: apiProduct.id,
    name: apiProduct.name,
    priceInCents: apiProduct.price_cents,
    stock: apiProduct.stock,
    imageUrl: apiProduct.image_url,
    category: apiProduct.category,
    // Pure data calculations
    isInStock: apiProduct.stock > 0,
    isLowStock: apiProduct.stock > 0 && apiProduct.stock <= 5,
  };
}
```

```typescript
// ─────────────────────────────────────────────────────────────
// 2. DATA SERVICE (API communication)
// ─────────────────────────────────────────────────────────────
// services/productService.ts

import { supabase } from '@/lib/supabase';
import { mapApiProductToViewModel } from '@/models/productModel';

export const productService = {
  async getAll(filters?: { category?: string; inStock?: boolean }) {
    let query = supabase.from('products').select('*');

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    if (filters?.inStock) {
      query = query.gt('stock', 0);
    }

    const { data, error } = await query;
    
    if (error) throw error;
    
    // Transform before returning
    return data.map(mapApiProductToViewModel);
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    
    return mapApiProductToViewModel(data);
  },

  async updateStock(id: string, quantity: number) {
    const { error } = await supabase
      .from('products')
      .update({ stock: quantity })
      .eq('id', id);

    if (error) throw error;
  },
};
```

```typescript
// ─────────────────────────────────────────────────────────────
// 3. REACT QUERY HOOK (Server state management)
// ─────────────────────────────────────────────────────────────
// hooks/data/useProducts.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/services/productService';

export function useProducts(filters?: { category?: string; inStock?: boolean }) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => productService.getAll(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getById(id),
    enabled: !!id,
  });
}

export function useUpdateProductStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      productService.updateStock(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}
```

```typescript
// ─────────────────────────────────────────────────────────────
// 4. ZUSTAND STORE (Client state - UI preferences, filters)
// ─────────────────────────────────────────────────────────────
// stores/useProductFilterStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProductFilterState {
  category: string | null;
  priceRange: [number, number];
  sortBy: 'name' | 'price' | 'newest';
  viewMode: 'grid' | 'list';
  
  // Actions
  setCategory: (category: string | null) => void;
  setPriceRange: (range: [number, number]) => void;
  setSortBy: (sortBy: 'name' | 'price' | 'newest') => void;
  setViewMode: (mode: 'grid' | 'list') => void;
  reset: () => void;
}

const initialState = {
  category: null,
  priceRange: [0, 100000] as [number, number],
  sortBy: 'newest' as const,
  viewMode: 'grid' as const,
};

export const useProductFilterStore = create<ProductFilterState>()(
  persist(
    (set) => ({
      ...initialState,

      setCategory: (category) => set({ category }),
      setPriceRange: (priceRange) => set({ priceRange }),
      setSortBy: (sortBy) => set({ sortBy }),
      setViewMode: (viewMode) => set({ viewMode }),
      reset: () => set(initialState),
    }),
    {
      name: 'product-filters',
    }
  )
);
```

---

## 🧠 Layer 2: Business Logic Layer (What to Do)

### Purpose
- Orchestrate data operations
- Handle user interactions
- Implement business rules
- Connect data to presentation

### What Goes Here
- ✅ Custom hooks (useProductCard, useCheckout)
- ✅ Form validation logic
- ✅ Event handlers
- ✅ Calculations (cart totals, discounts)
- ✅ Business rules (can user checkout?)

### What Doesn't Go Here
- ❌ JSX/rendering
- ❌ CSS/styling
- ❌ Layout decisions
- ❌ Direct API calls

---

### Example: Product Business Logic

```typescript
// ─────────────────────────────────────────────────────────────
// HEADLESS HOOK (Pure business logic, zero UI)
// ─────────────────────────────────────────────────────────────
// hooks/business/useProductCard.ts

import { useState } from 'react';
import { useCartStore } from '@/stores/useCartStore';
import { useWishlistStore } from '@/stores/useWishlistStore';
import { ProductViewModel } from '@/models/productModel';
import { formatCurrency } from '@/utils/currency';
import { toast } from 'sonner';

interface UseProductCardParams {
  product: ProductViewModel;
}

export function useProductCard({ product }: UseProductCardParams) {
  const [quantity, setQuantity] = useState(1);
  const addToCart = useCartStore((state) => state.addItem);
  const addToWishlist = useWishlistStore((state) => state.addItem);

  // Business logic: Can this product be added to cart?
  const canAddToCart = product.isInStock && quantity <= product.stock;

  // Business logic: Quantity controls
  const handleQuantityIncrease = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const handleQuantityDecrease = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleQuantityChange = (newQuantity: number) => {
    const validQuantity = Math.max(1, Math.min(newQuantity, product.stock));
    setQuantity(validQuantity);
  };

  // Business logic: Add to cart action
  const handleAddToCart = () => {
    if (!canAddToCart) {
      toast.error('Product is out of stock');
      return;
    }

    addToCart(product, quantity);
    toast.success(`${product.name} added to cart`);
    setQuantity(1); // Reset quantity
  };

  // Business logic: Add to wishlist action
  const handleAddToWishlist = () => {
    addToWishlist(product);
    toast.success(`${product.name} added to wishlist`);
  };

  // Return ONLY data and functions, NO JSX
  return {
    // Data
    product,
    quantity,
    canAddToCart,
    formattedPrice: formatCurrency(product.priceInCents),
    stockStatus: product.isLowStock 
      ? `Only ${product.stock} left!` 
      : product.isInStock 
        ? 'In stock' 
        : 'Out of stock',
    
    // Actions
    handleAddToCart,
    handleAddToWishlist,
    handleQuantityIncrease,
    handleQuantityDecrease,
    handleQuantityChange,
  };
}
```

```typescript
// ─────────────────────────────────────────────────────────────
// ANOTHER EXAMPLE: Cart Business Logic
// ─────────────────────────────────────────────────────────────
// hooks/business/useCart.ts

import { useCartStore } from '@/stores/useCartStore';
import { formatCurrency } from '@/utils/currency';
import { useMemo } from 'react';

export function useCart() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  // Business logic: Calculate totals
  const calculations = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + item.product.priceInCents * item.quantity,
      0
    );

    const tax = Math.round(subtotal * 0.08); // 8% tax
    const shipping = subtotal > 5000 ? 0 : 599; // Free shipping over $50
    const total = subtotal + tax + shipping;

    return {
      subtotal,
      tax,
      shipping,
      total,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [items]);

  // Business logic: Can user checkout?
  const canCheckout = items.length > 0 && 
    items.every(item => item.product.isInStock);

  // Business logic: Validation messages
  const validationMessages = useMemo(() => {
    const messages: string[] = [];

    items.forEach(item => {
      if (!item.product.isInStock) {
        messages.push(`${item.product.name} is out of stock`);
      } else if (item.quantity > item.product.stock) {
        messages.push(`Only ${item.product.stock} ${item.product.name} available`);
      }
    });

    return messages;
  }, [items]);

  return {
    // Data
    items,
    isEmpty: items.length === 0,
    itemCount: calculations.itemCount,
    
    // Formatted values
    formattedSubtotal: formatCurrency(calculations.subtotal),
    formattedTax: formatCurrency(calculations.tax),
    formattedShipping: calculations.shipping === 0 
      ? 'FREE' 
      : formatCurrency(calculations.shipping),
    formattedTotal: formatCurrency(calculations.total),
    
    // Business state
    canCheckout,
    validationMessages,
    qualifiesForFreeShipping: calculations.subtotal >= 5000,
    amountUntilFreeShipping: calculations.subtotal < 5000 
      ? 5000 - calculations.subtotal 
      : 0,
    
    // Actions
    updateQuantity,
    removeItem,
    clearCart,
  };
}
```

---

## 🎨 Layer 3: Presentation Layer (How it Looks)

### Purpose
- Render UI components
- Apply styling
- Compose layouts
- Handle visual states

### What Goes Here
- ✅ JSX/rendering
- ✅ CSS/styling
- ✅ Layout composition
- ✅ Visual variations (size, color, variant)
- ✅ Animations

### What Doesn't Go Here
- ❌ Business logic
- ❌ Data fetching
- ❌ State management
- ❌ Calculations

---

### Example: Product Presentation Components

```typescript
// ─────────────────────────────────────────────────────────────
// 1. DESIGN TOKENS (Foundation)
// ─────────────────────────────────────────────────────────────
// design/tokens.ts

export const tokens = {
  colors: {
    primary: 'var(--color-primary)',
    accent: 'var(--color-accent)',
    success: 'var(--color-success)',
    error: 'var(--color-error)',
  },
  spacing: {
    xs: 'var(--space-xs)',
    sm: 'var(--space-sm)',
    md: 'var(--space-md)',
    lg: 'var(--space-lg)',
  },
  borderRadius: {
    sm: 'var(--radius-sm)',
    md: 'var(--radius-md)',
    card: 'var(--radius-md)',
  },
};
```

```tsx
// ─────────────────────────────────────────────────────────────
// 2. PRIMITIVE COMPONENTS (Building blocks)
// ─────────────────────────────────────────────────────────────
// components/primitives/Box.tsx

interface BoxProps {
  children: React.ReactNode;
  className?: string;
  padding?: string;
  margin?: string;
  style?: React.CSSProperties;
}

export function Box({ 
  children, 
  className = '', 
  padding, 
  margin, 
  ...props 
}: BoxProps) {
  return (
    <div
      className={className}
      style={{
        padding,
        margin,
        ...props.style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
```

```tsx
// components/primitives/Stack.tsx

interface StackProps {
  children: React.ReactNode;
  spacing?: 'xs' | 'sm' | 'md' | 'lg';
  direction?: 'horizontal' | 'vertical';
  align?: 'start' | 'center' | 'end';
}

export function Stack({ 
  children, 
  spacing = 'md', 
  direction = 'vertical',
  align = 'start',
}: StackProps) {
  const spacingMap = {
    xs: tokens.spacing.xs,
    sm: tokens.spacing.sm,
    md: tokens.spacing.md,
    lg: tokens.spacing.lg,
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: direction === 'vertical' ? 'column' : 'row',
        alignItems: align === 'center' ? 'center' : align === 'end' ? 'flex-end' : 'flex-start',
        gap: spacingMap[spacing],
      }}
    >
      {children}
    </div>
  );
}
```

```tsx
// ─────────────────────────────────────────────────────────────
// 3. COMPOSITION COMPONENTS (Reusable layouts)
// ─────────────────────────────────────────────────────────────
// components/layouts/Card.tsx

import { Box } from '../primitives/Box';
import { tokens } from '@/design/tokens';
import styles from './Card.module.css';

interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'flat';
  padding?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Card({ 
  children, 
  variant = 'elevated',
  padding = 'md',
  className = '',
}: CardProps) {
  return (
    <Box
      className={`${styles.card} ${styles[variant]} ${className}`}
      padding={tokens.spacing[padding]}
    >
      {children}
    </Box>
  );
}
```

```tsx
// ─────────────────────────────────────────────────────────────
// 4. PRODUCT-SPECIFIC PRESENTATION COMPONENTS
// ─────────────────────────────────────────────────────────────
// components/products/ProductImage.tsx

import { LazyLoadImage } from 'react-lazy-load-image-component';
import styles from './ProductImage.module.css';

interface ProductImageProps {
  src: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ProductImage({ src, alt, size = 'md' }: ProductImageProps) {
  const sizeMap = {
    sm: 150,
    md: 300,
    lg: 500,
  };

  return (
    <LazyLoadImage
      src={src}
      alt={alt}
      width={sizeMap[size]}
      height={sizeMap[size]}
      effect="blur"
      className={styles.image}
    />
  );
}
```

```tsx
// components/products/ProductPrice.tsx

import styles from './ProductPrice.module.css';

interface ProductPriceProps {
  price: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ProductPrice({ 
  price, 
  size = 'md',
  className = '',
}: ProductPriceProps) {
  return (
    <span className={`${styles.price} ${styles[size]} ${className}`}>
      {price}
    </span>
  );
}
```

```tsx
// components/products/StockBadge.tsx

import { Badge } from '@/components/primitives/Badge';
import styles from './StockBadge.module.css';

interface StockBadgeProps {
  status: string;
  isLowStock: boolean;
  isInStock: boolean;
}

export function StockBadge({ status, isLowStock, isInStock }: StockBadgeProps) {
  const variant = !isInStock ? 'error' : isLowStock ? 'warning' : 'success';

  return (
    <Badge variant={variant} className={styles.badge}>
      {status}
    </Badge>
  );
}
```

```tsx
// ─────────────────────────────────────────────────────────────
// 5. LAYOUT VARIATIONS (Different visual arrangements)
// ─────────────────────────────────────────────────────────────
// components/products/layouts/ProductCardGrid.tsx

import { Card } from '@/components/layouts/Card';
import { Stack } from '@/components/primitives/Stack';
import { ProductImage } from '../ProductImage';
import { ProductPrice } from '../ProductPrice';
import { StockBadge } from '../StockBadge';
import { Button } from '@/components/primitives/Button';
import { Heart } from 'lucide-react';
import styles from './ProductCardGrid.module.css';

interface ProductCardGridProps {
  // Pure data props
  name: string;
  imageUrl: string;
  formattedPrice: string;
  stockStatus: string;
  isLowStock: boolean;
  isInStock: boolean;
  canAddToCart: boolean;
  
  // Action props
  onAddToCart: () => void;
  onAddToWishlist: () => void;
}

export function ProductCardGrid({
  name,
  imageUrl,
  formattedPrice,
  stockStatus,
  isLowStock,
  isInStock,
  canAddToCart,
  onAddToCart,
  onAddToWishlist,
}: ProductCardGridProps) {
  return (
    <Card variant="elevated" className={styles.card}>
      <div className={styles.imageWrapper}>
        <ProductImage src={imageUrl} alt={name} size="md" />
        <button 
          className={styles.wishlistButton}
          onClick={onAddToWishlist}
          aria-label="Add to wishlist"
        >
          <Heart size={20} />
        </button>
      </div>

      <Stack spacing="sm">
        <h3 className={styles.title}>{name}</h3>
        
        <ProductPrice price={formattedPrice} size="lg" />
        
        <StockBadge 
          status={stockStatus}
          isLowStock={isLowStock}
          isInStock={isInStock}
        />
        
        <Button
          onClick={onAddToCart}
          disabled={!canAddToCart}
          fullWidth
        >
          Add to Cart
        </Button>
      </Stack>
    </Card>
  );
}
```

```tsx
// components/products/layouts/ProductCardList.tsx

import { Card } from '@/components/layouts/Card';
import { ProductImage } from '../ProductImage';
import { ProductPrice } from '../ProductPrice';
import { Button } from '@/components/primitives/Button';
import styles from './ProductCardList.module.css';

interface ProductCardListProps {
  name: string;
  imageUrl: string;
  formattedPrice: string;
  canAddToCart: boolean;
  onAddToCart: () => void;
}

export function ProductCardList({
  name,
  imageUrl,
  formattedPrice,
  canAddToCart,
  onAddToCart,
}: ProductCardListProps) {
  return (
    <Card variant="outlined" className={styles.card}>
      <div className={styles.content}>
        <ProductImage src={imageUrl} alt={name} size="sm" />
        
        <div className={styles.info}>
          <h4 className={styles.title}>{name}</h4>
          <ProductPrice price={formattedPrice} size="md" />
        </div>
        
        <Button
          onClick={onAddToCart}
          disabled={!canAddToCart}
          size="sm"
        >
          Add
        </Button>
      </div>
    </Card>
  );
}
```

---

## 🔗 Connecting the Layers

### The Complete Flow

```tsx
// ─────────────────────────────────────────────────────────────
// SMART COMPONENT (Connects logic to presentation)
// ─────────────────────────────────────────────────────────────
// components/products/ProductCard.tsx

import { useProductCard } from '@/hooks/business/useProductCard';
import { ProductViewModel } from '@/models/productModel';
import { ProductCardGrid } from './layouts/ProductCardGrid';
import { ProductCardList } from './layouts/ProductCardList';

interface ProductCardProps {
  product: ProductViewModel;
  layout?: 'grid' | 'list';
}

export function ProductCard({ product, layout = 'grid' }: ProductCardProps) {
  // LAYER 2: Get business logic from headless hook
  const {
    formattedPrice,
    stockStatus,
    canAddToCart,
    handleAddToCart,
    handleAddToWishlist,
  } = useProductCard({ product });

  // LAYER 3: Choose presentation component based on layout
  const LayoutComponent = layout === 'grid' ? ProductCardGrid : ProductCardList;

  // Pass ONLY data and callbacks to presentation
  return (
    <LayoutComponent
      name={product.name}
      imageUrl={product.imageUrl}
      formattedPrice={formattedPrice}
      stockStatus={stockStatus}
      isLowStock={product.isLowStock}
      isInStock={product.isInStock}
      canAddToCart={canAddToCart}
      onAddToCart={handleAddToCart}
      onAddToWishlist={handleAddToWishlist}
    />
  );
}
```

```tsx
// ─────────────────────────────────────────────────────────────
// PAGE/ORGANISM (Fetches data, composes components)
// ─────────────────────────────────────────────────────────────
// components/features/products/ProductGrid.tsx

import { useProducts } from '@/hooks/data/useProducts';
import { useProductFilterStore } from '@/stores/useProductFilterStore';
import { ProductCard } from '@/components/products/ProductCard';
import { LoadingSpinner } from '@/components/primitives/LoadingSpinner';
import { ErrorMessage } from '@/components/primitives/ErrorMessage';
import styles from './ProductGrid.module.css';

export function ProductGrid() {
  // LAYER 1: Get data
  const filters = useProductFilterStore();
  const { data: products, isLoading, error } = useProducts({
    category: filters.category || undefined,
    inStock: true,
  });

  // LAYER 3: Render presentation
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message="Failed to load products" />;
  if (!products || products.length === 0) {
    return <p>No products found</p>;
  }

  return (
    <div className={styles.grid}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          layout={filters.viewMode}
        />
      ))}
    </div>
  );
}
```

---

## ✅ Best Practices

### DO's

#### 1. Keep Data Models Pure
```typescript
// ✅ GOOD: Pure data transformation
export function mapApiProductToViewModel(apiProduct: any): ProductViewModel {
  return {
    id: apiProduct.id,
    name: apiProduct.name,
    isInStock: apiProduct.stock > 0,
  };
}

// ❌ BAD: Including display logic in model
export function mapApiProductToViewModel(apiProduct: any) {
  return {
    id: apiProduct.id,
    name: apiProduct.name,
    stockBadgeColor: apiProduct.stock > 0 ? 'green' : 'red', // NO! This is UI logic
  };
}
```

#### 2. Headless Hooks Return Only Data and Functions
```typescript
// ✅ GOOD: Returns data and handlers
export function useProductCard({ product }) {
  return {
    formattedPrice: formatCurrency(product.priceInCents),
    handleAddToCart: () => addToCart(product),
  };
}

// ❌ BAD: Returns JSX
export function useProductCard({ product }) {
  return {
    priceElement: <span>${product.price}</span>, // NO! This is presentation
  };
}
```

#### 3. Presentation Components Accept Props Only
```tsx
// ✅ GOOD: Pure presentation
export function ProductPrice({ price }: { price: string }) {
  return <span className="price">{price}</span>;
}

// ❌ BAD: Fetching data in presentation
export function ProductPrice({ productId }: { productId: string }) {
  const { data } = useProduct(productId); // NO! This is data logic
  return <span>{data?.price}</span>;
}
```

#### 4. Separate Concerns in Event Handlers
```tsx
// ✅ GOOD: Business logic in hook, presentation in component
function useProductCard({ product }) {
  const handleAddToCart = () => {
    // Business logic
    if (!product.isInStock) {
      toast.error('Out of stock');
      return;
    }
    addToCart(product);
  };
  return { handleAddToCart };
}

function ProductButton({ onAddToCart }) {
  // Presentation only
  return <Button onClick={onAddToCart}>Add</Button>;
}

// ❌ BAD: Mixing concerns
function ProductButton({ product }) {
  const handleClick = () => {
    if (!product.isInStock) {
      toast.error('Out of stock');
      return;
    }
    addToCart(product);
  };
  return <Button onClick={handleClick}>Add</Button>;
}
```

#### 5. Use Composition Over Props
```tsx
// ✅ GOOD: Composition
<Card>
  <ProductImage src={imageUrl} />
  <ProductTitle>{name}</ProductTitle>
  <ProductPrice price={price} />
</Card>

// ❌ BAD: Passing too many props
<Card
  imageUrl={imageUrl}
  title={name}
  price={price}
  showImage={true}
  showTitle={true}
  showPrice={true}
/>
```

---

### DON'Ts

#### 1. Don't Put Business Logic in Presentation
```tsx
// ❌ BAD
export function ProductCard({ product }) {
  const [quantity, setQuantity] = useState(1);
  
  const handleAddToCart = () => {
    if (!product.isInStock) {
      toast.error('Out of stock');
      return;
    }
    useCartStore.getState().addItem(product, quantity);
  };

  return <button onClick={handleAddToCart}>Add</button>;
}

// ✅ GOOD - Move logic to hook
export function ProductCard({ product }) {
  const { handleAddToCart } = useProductCard({ product });
  return <button onClick={handleAddToCart}>Add</button>;
}
```

#### 2. Don't Put Styling in Business Logic
```typescript
// ❌ BAD
export function useProductCard({ product }) {
  return {
    buttonColor: product.isInStock ? 'green' : 'gray', // NO!
    titleSize: '18px', // NO!
  };
}

// ✅ GOOD - Return semantic state, let UI decide styling
export function useProductCard({ product }) {
  return {
    canAddToCart: product.isInStock,
    // UI component decides what "canAddToCart" looks like
  };
}
```

#### 3. Don't Mix Data Fetching with Presentation
```tsx
// ❌ BAD
export function ProductCard({ productId }) {
  const { data: product } = useProduct(productId);
  return <div>{product?.name}</div>;
}

// ✅ GOOD - Fetch in parent, pass data down
export function ProductGrid() {
  const { data: products } = useProducts();
  return products.map(product => (
    <ProductCard product={product} />
  ));
}
```

#### 4. Don't Create "God Components"
```tsx
// ❌ BAD - Component does everything
export function ProductCard({ product }) {
  const { data: relatedProducts } = useRelatedProducts(product.id);
  const { data: reviews } = useReviews(product.id);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  
  const handleAddToCart = () => {
    // 50 lines of logic
  };

  return (
    <div>
      {/* 200 lines of JSX */}
    </div>
  );
}

// ✅ GOOD - Split into focused components
export function ProductCard({ product }) {
  const { handleAddToCart } = useProductCard({ product });
  return (
    <Card>
      <ProductImage product={product} />
      <ProductInfo product={product} />
      <ProductActions onAddToCart={handleAddToCart} />
    </Card>
  );
}
```

---

## 🎯 Decision Tree: Where Does This Code Go?

```
Is this code...

├─ Fetching data from API?
│  └─ ✅ Data Layer → Service or React Query hook
│
├─ Transforming API response?
│  └─ ✅ Data Layer → Model
│
├─ Storing application state?
│  └─ ✅ Data Layer → Zustand store
│
├─ Handling user interaction?
│  └─ ✅ Business Logic Layer → Headless hook
│
├─ Calculating derived values?
│  └─ ✅ Business Logic Layer → Headless hook
│
├─ Validating form input?
│  └─ ✅ Business Logic Layer → Form hook with Zod
│
├─ Rendering JSX?
│  └─ ✅ Presentation Layer → Component
│
├─ Applying CSS styles?
│  └─ ✅ Presentation Layer → Component + CSS Module
│
└─ Making layout decisions?
   └─ ✅ Presentation Layer → Layout component
```

---

## 📁 Recommended File Structure

```
src/
├── data/                           # LAYER 1: DATA
│   ├── models/
│   │   ├── productModel.ts         # Data transformations
│   │   ├── cartModel.ts
│   │   └── orderModel.ts
│   ├── services/
│   │   ├── productService.ts       # API calls
│   │   ├── orderService.ts
│   │   └── paymentService.ts
│   └── hooks/
│       ├── useProducts.ts          # React Query
│       ├── useOrders.ts
│       └── useAuth.ts
│
├── stores/                         # LAYER 1: STATE
│   ├── useCartStore.ts             # Zustand stores
│   ├── useWishlistStore.ts
│   ├── useFilterStore.ts
│   └── useUIStore.ts
│
├── hooks/                          # LAYER 2: BUSINESS LOGIC
│   ├── business/
│   │   ├── useProductCard.ts       # Headless hooks
│   │   ├── useCart.ts
│   │   ├── useCheckout.ts
│   │   └── useProductFilter.ts
│   └── forms/
│       ├── useCheckoutForm.ts
│       └── useProductReviewForm.ts
│
├── components/                     # LAYER 3: PRESENTATION
│   ├── primitives/                 # Atoms
│   │   ├── Box.tsx
│   │   ├── Stack.tsx
│   │   ├── Button.tsx
│   │   └── Badge.tsx
│   ├── layouts/                    # Molecules
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   └── Grid.tsx
│   ├── products/                   # Domain-specific UI
│   │   ├── ProductImage.tsx
│   │   ├── ProductPrice.tsx
│   │   ├── StockBadge.tsx
│   │   ├── ProductCard.tsx         # Smart component
│   │   └── layouts/
│   │       ├── ProductCardGrid.tsx # Grid layout
│   │       └── ProductCardList.tsx # List layout
│   └── cart/
│       ├── CartItem.tsx
│       ├── CartSummary.tsx
│       └── CartTotal.tsx
│
├── design/                         # DESIGN SYSTEM
│   ├── tokens.ts                   # Design tokens
│   └── themes/
│       ├── default.css
│       └── dark.css
│
└── utils/                          # UTILITIES
    ├── currency.ts                 # Pure functions
    ├── formatDate.ts
    └── validation.ts
```

---

## 🚀 Practical Example: Complete Feature

Let's build a "Add to Cart" feature following proper separation:

```typescript
// ═══════════════════════════════════════════════════════════
// LAYER 1: DATA
// ═══════════════════════════════════════════════════════════

// stores/useCartStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  product: ProductViewModel;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (product: ProductViewModel, quantity: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.product.id === product.id
          );

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }

          return {
            items: [...state.items, { product, quantity }],
          };
        });
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item
          ),
        }));
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'cart-storage',
    }
  )
);

// ═══════════════════════════════════════════════════════════
// LAYER 2: BUSINESS LOGIC
// ═══════════════════════════════════════════════════════════

// hooks/business/useAddToCart.ts
import { useCartStore } from '@/stores/useCartStore';
import { ProductViewModel } from '@/data/models/productModel';
import { toast } from 'sonner';

export function useAddToCart() {
  const addItem = useCartStore((state) => state.addItem);

  const addToCart = (product: ProductViewModel, quantity: number = 1) => {
    // Business rule: Check stock availability
    if (!product.isInStock) {
      toast.error(`${product.name} is out of stock`);
      return false;
    }

    // Business rule: Check quantity limit
    if (quantity > product.stock) {
      toast.error(`Only ${product.stock} items available`);
      return false;
    }

    // Execute action
    addItem(product, quantity);
    
    // User feedback
    toast.success(`${product.name} added to cart`);
    
    return true;
  };

  return { addToCart };
}

// ═══════════════════════════════════════════════════════════
// LAYER 3: PRESENTATION
// ═══════════════════════════════════════════════════════════

// components/products/AddToCartButton.tsx
import { Button } from '@/components/primitives/Button';
import { ShoppingCart } from 'lucide-react';
import { ProductViewModel } from '@/data/models/productModel';
import { useAddToCart } from '@/hooks/business/useAddToCart';
import styles from './AddToCartButton.module.css';

interface AddToCartButtonProps {
  product: ProductViewModel;
  quantity?: number;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export function AddToCartButton({
  product,
  quantity = 1,
  size = 'md',
  fullWidth = false,
}: AddToCartButtonProps) {
  const { addToCart } = useAddToCart();

  const handleClick = () => {
    addToCart(product, quantity);
  };

  return (
    <Button
      onClick={handleClick}
      disabled={!product.isInStock}
      size={size}
      fullWidth={fullWidth}
      className={styles.button}
    >
      <ShoppingCart size={18} />
      {product.isInStock ? 'Add to Cart' : 'Out of Stock'}
    </Button>
  );
}
```

---

## 🎓 Key Takeaways

1. **Data Layer**: Stores, fetches, and transforms data. No UI concerns.

2. **Business Logic Layer**: Orchestrates data operations, implements business rules. No rendering.

3. **Presentation Layer**: Renders UI, applies styling. No data fetching or business logic.

4. **Smart Components**: Connect business logic to presentation. Minimal logic.

5. **Dumb Components**: Pure presentation. Accept props, render UI.

6. **Single Responsibility**: Each file/function does ONE thing well.

7. **Testability**: Each layer can be tested independently.

---

## 🧪 Testing Each Layer

```typescript
// Test Data Layer
describe('productService', () => {
  it('should fetch products', async () => {
    const products = await productService.getAll();
    expect(products).toHaveLength(10);
  });
});

// Test Business Logic Layer
describe('useProductCard', () => {
  it('should prevent adding out of stock products', () => {
    const product = { ...mockProduct, isInStock: false };
    const { result } = renderHook(() => useProductCard({ product }));
    
    result.current.handleAddToCart();
    
    expect(mockAddToCart).not.toHaveBeenCalled();
    expect(mockToast.error).toHaveBeenCalled();
  });
});

// Test Presentation Layer
describe('ProductCard', () => {
  it('should render product name', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('Test Product')).toBeInTheDocument();
  });
});
```

---

**Remember:** Good separation of concerns makes your code:
- ✅ Easier to test
- ✅ Easier to maintain
- ✅ Easier to refactor
- ✅ Easier to collaborate on
- ✅ More reusable

Keep data, logic, and presentation separate, and your codebase will thank you! 🎯