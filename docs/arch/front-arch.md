# Data Flow & Architecture Patterns Guide (Zustand Edition)

This document explains the **layered architecture patterns** for React applications using **Zustand** as the state management solution. These patterns are particularly well-suited for e-commerce applications where state is interconnected and persistence is crucial.

---

## Project Notes (Nura / MVP Constraints)

This file contains **general examples**. In this project, the constitution overrides any conflicting example:

- **No authentication in MVP**: do not implement login/signup/password flows or auth tokens.
- **WhatsApp checkout only**: do not implement payment gateway flows or payment forms.
- **TypeScript-first**: prefer `.ts`/`.tsx` in project code.

For the project-specific, constitution-aligned standard version of these guidelines, use:
- `docs/standards/front-architecture.md`

---

## 🏛 Core Architecture: The 5-Layer Pattern

```
┌─────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                        │
│  (Pages & Components - React)                                    │
└─────────────────────────────────────────────────────────────────┘
                              ▼ reads/subscribes
┌─────────────────────────────────────────────────────────────────┐
│                          STATE LAYER                             │
│  (Zustand Stores - Single source of truth)                      │
└─────────────────────────────────────────────────────────────────┘
                              ▼ calls
┌─────────────────────────────────────────────────────────────────┐
│                         SERVICE LAYER                            │
│  (API calls, external integrations)                              │
└─────────────────────────────────────────────────────────────────┘
                              ▼ transforms with
┌─────────────────────────────────────────────────────────────────┐
│                          MODEL LAYER                             │
│  (Data transformation, business logic, validation)               │
└─────────────────────────────────────────────────────────────────┘
                              ▼ uses
┌─────────────────────────────────────────────────────────────────┐
│                         UTILITY LAYER                            │
│  (Formatters, helpers, pure functions)                           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 1️⃣ Presentation Layer (Pages & Components)

### Pattern: **Container-Presentational Separation**

**Pages** act as "smart containers" that:
- Own the data fetching lifecycle
- Connect to Zustand stores
- Orchestrate child components

**Components** are "presentational" - they receive data via props and emit events.

### Example Pattern:

```jsx
// PAGE (Container) - Connects to Zustand stores, handles side effects
function ProductSearchPage() {
    // 1. Subscribe to specific state slices (Zustand auto-optimizes)
    const products = useProductStore((state) => state.products);
    const isLoading = useProductStore((state) => state.isLoading);
    const fetchProducts = useProductStore((state) => state.fetchProducts);
    
    const filters = useFilterStore((state) => state.filters);
    const setFilters = useFilterStore((state) => state.setFilters);

    // 2. Trigger data fetching on mount or state change
    useEffect(() => {
        fetchProducts();
    }, [filters, fetchProducts]);

    // 3. Render child components with props
    return (
        <div>
            <FilterPanel filters={filters} onChange={setFilters} />
            <ProductList products={products} isLoading={isLoading} />
        </div>
    );
}

// COMPONENT (Presentational) - Pure, no direct store access
function ProductList({ products, isLoading }) {
    if (isLoading) return <Spinner />;
    return products.map(p => <ProductCard key={p.id} product={p} />);
}
```

### Why This Pattern?

| Benefit | Explanation |
|---------|-------------|
| **Testability** | Components can be tested with mock props |
| **Reusability** | Components aren't coupled to specific stores |
| **Clarity** | Clear separation between "smart" and "dumb" components |

---

## 2️⃣ State Layer (Zustand Stores)

### Pattern: **Domain-Driven Store Splitting**

Instead of one monolithic store, split by **domain concern**:

```
stores/
├── useProductStore.js     # Product catalog, search results
├── useCartStore.js        # Shopping cart, line items
├── useCheckoutStore.js    # Checkout flow, payment info
├── useUserStore.js        # User profile, auth state
├── useOrderStore.js       # Order history, tracking
└── useUIStore.js          # Modal state, toasts, loading
```

### Core Zustand Store Structure:

```jsx
// stores/useProductStore.js
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { searchProducts } from '../services/productService';
import { mapApiProductToModel } from '../models/productModel';

export const useProductStore = create(
    devtools(
        (set, get) => ({
            // 1. STATE: Raw data storage
            products: [],
            selectedProduct: null,
            isLoading: false,
            error: null,
            lastSearchQuery: '',

            // 2. ACTIONS: State mutations + side effects
            fetchProducts: async (query) => {
                set({ isLoading: true, error: null });
                try {
                    // Read from other stores using get()
                    const { filters } = useFilterStore.getState();
                    
                    // Call service layer
                    const rawProducts = await searchProducts(query, filters);
                    
                    // Transform with model layer
                    const products = rawProducts.map(mapApiProductToModel);
                    
                    set({ 
                        products, 
                        lastSearchQuery: query,
                        isLoading: false 
                    });
                } catch (error) {
                    set({ 
                        error: error.message, 
                        isLoading: false 
                    });
                }
            },

            selectProduct: (product) => {
                set({ selectedProduct: product });
            },

            // 3. COMPUTED/DERIVED STATE (via functions)
            getProductById: (id) => {
                return get().products.find(p => p.id === id);
            },

            // 4. RESET: Clean state for unmounting/logout
            reset: () => {
                set({
                    products: [],
                    selectedProduct: null,
                    isLoading: false,
                    error: null,
                });
            },
        }),
        { name: 'ProductStore' } // DevTools identifier
    )
);
```

### E-Commerce Specific: Cart Store with Persistence

```jsx
// stores/useCartStore.js
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export const useCartStore = create(
    devtools(
        persist(
            (set, get) => ({
                items: [],
                
                addItem: (product, quantity = 1) => {
                    set((state) => {
                        const existingItem = state.items.find(
                            item => item.product.id === product.id
                        );

                        if (existingItem) {
                            return {
                                items: state.items.map(item =>
                                    item.product.id === product.id
                                        ? { ...item, quantity: item.quantity + quantity }
                                        : item
                                )
                            };
                        }

                        return {
                            items: [...state.items, { product, quantity }]
                        };
                    });
                },

                removeItem: (productId) => {
                    set((state) => ({
                        items: state.items.filter(
                            item => item.product.id !== productId
                        )
                    }));
                },

                updateQuantity: (productId, quantity) => {
                    if (quantity <= 0) {
                        get().removeItem(productId);
                        return;
                    }

                    set((state) => ({
                        items: state.items.map(item =>
                            item.product.id === productId
                                ? { ...item, quantity }
                                : item
                        )
                    }));
                },

                // Computed values as functions
                getTotalItems: () => {
                    return get().items.reduce((sum, item) => sum + item.quantity, 0);
                },

                getTotalPrice: () => {
                    return get().items.reduce(
                        (sum, item) => sum + (item.product.price * item.quantity),
                        0
                    );
                },

                clearCart: () => set({ items: [] }),
            }),
            {
                name: 'cart-storage', // localStorage key
                // Optional: only persist specific fields
                partialize: (state) => ({ items: state.items }),
            }
        ),
        { name: 'CartStore' }
    )
);
```

### Store Communication Pattern

**Reading from other stores**:
```jsx
// ✅ GOOD: Read another store's state using getState()
const fetchProducts = async (query) => {
    const { filters } = useFilterStore.getState();  // Read-only
    const { user } = useUserStore.getState();
    
    const products = await searchProducts(query, filters, user?.preferences);
    set({ products });
};
```

**Coordinating multiple stores**:
```jsx
// stores/useCheckoutStore.js
export const useCheckoutStore = create((set, get) => ({
    isProcessing: false,
    
    processCheckout: async () => {
        set({ isProcessing: true });
        
        try {
            // Read from other stores
            const { items, getTotalPrice, clearCart } = useCartStore.getState();
            const { user } = useUserStore.getState();
            
            // Process order
            const order = await createOrder({
                items,
                userId: user.id,
                total: getTotalPrice(),
            });
            
            // Update multiple stores
            clearCart();
            useOrderStore.getState().addOrder(order);
            
            set({ isProcessing: false });
            return order;
        } catch (error) {
            set({ isProcessing: false, error: error.message });
            throw error;
        }
    },
}));
```

### Cross-Store Coordination in Components

When stores need to coordinate, use **explicit composition** in the page/component layer:

```jsx
// Page orchestrates multiple stores
function CheckoutPage() {
    const processCheckout = useCheckoutStore((state) => state.processCheckout);
    const cartItems = useCartStore((state) => state.items);
    const isProcessing = useCheckoutStore((state) => state.isProcessing);

    const handleCheckout = async () => {
        try {
            await processCheckout();
            navigate('/order-confirmation');
        } catch (error) {
            toast.error('Checkout failed');
        }
    };

    return (
        <div>
            <CartSummary items={cartItems} />
            <CheckoutButton 
                onClick={handleCheckout} 
                disabled={isProcessing || cartItems.length === 0}
            />
        </div>
    );
}
```

---

## 3️⃣ Service Layer (API Integration)

### Pattern: **Thin Adapter Layer**

Services are **thin wrappers** that:
1. Know how to call external APIs
2. Handle authentication/headers
3. Return **raw** responses (transformation happens in models)

```jsx
// services/productService.js

const API_BASE_URL = import.meta.env.VITE_API_URL;

// Service function - thin, focused on API communication
export const searchProducts = async (searchText, filters, options) => {
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`,
    };

    const body = {
        query: searchText,
        filters: filters,
        ...options,
    };

    const response = await fetch(`${API_BASE_URL}/products/search`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
    }

    const rawData = await response.json();

    // Return raw data - transformation happens in model layer
    return rawData;
};

export const getProductById = async (productId) => {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`);
    
    if (!response.ok) {
        throw new Error('Product not found');
    }
    
    return response.json();
};

export const updateInventory = async (productId, quantity) => {
    const response = await fetch(`${API_BASE_URL}/products/${productId}/inventory`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
    });
    
    return response.json();
};
```

### Service Patterns Summary:

| Pattern | Use Case |
|---------|----------|
| **Direct Fetch** | Simple GET/POST to REST APIs |
| **Axios Instance** | When you need interceptors, retries |
| **GraphQL Client** | For GraphQL APIs (Apollo, urql) |
| **WebSocket** | Real-time updates (stock levels, prices) |

---

## 4️⃣ Model Layer (Data Transformation)

### Pattern: **API-to-UI Mapping**

The model layer is the **translator** between external API shapes and internal UI needs.

### Why Use Models?

1. **API responses are messy** - nested, inconsistent naming, missing fields
2. **UI needs are specific** - formatted prices, computed values, defaults
3. **Single source of transformation** - change once, fix everywhere

### Model Factory Pattern:

```jsx
// models/productModel.js

// 1. FACTORY FUNCTION - Creates a clean, typed object with defaults
export const createProductModel = ({
    id = '',
    name = 'Untitled Product',
    description = '',
    price = 0,
    salePrice = null,
    imageUrl = '/placeholder.png',
    stock = 0,
    category = 'uncategorized',
    rating = 0,
    reviewCount = 0,
    createdAt = null,
} = {}) => ({
    id,
    name,
    description,
    price,
    salePrice,
    imageUrl,
    stock,
    category,
    rating,
    reviewCount,
    createdAt,
    
    // Computed/derived values
    formattedPrice: formatCurrency(price),
    formattedSalePrice: salePrice ? formatCurrency(salePrice) : null,
    discount: salePrice ? Math.round(((price - salePrice) / price) * 100) : 0,
    isOnSale: salePrice !== null && salePrice < price,
    isInStock: stock > 0,
    isLowStock: stock > 0 && stock <= 5,
    ratingStars: Math.round(rating),
});

// 2. MAPPER FUNCTION - Translates API shape to model shape
export const mapApiProductToModel = (apiProduct) => {
    if (!apiProduct) return createProductModel();

    return createProductModel({
        id: apiProduct.product_id,              // Rename field
        name: apiProduct.product_name,          // Rename field
        description: apiProduct.desc || '',     // Safe default
        price: parseFloat(apiProduct.price),    // Transform type
        salePrice: apiProduct.sale_price ? parseFloat(apiProduct.sale_price) : null,
        imageUrl: apiProduct.images?.[0]?.url || '/placeholder.png',  // Safe access
        stock: apiProduct.inventory_count || 0,
        category: apiProduct.category?.slug || 'uncategorized',
        rating: apiProduct.avg_rating || 0,
        reviewCount: apiProduct.review_count || 0,
        createdAt: new Date(apiProduct.created_at),
    });
};
```

### E-Commerce Specific: Cart Item Model

```jsx
// models/cartItemModel.js

export const createCartItemModel = ({
    product,
    quantity = 1,
} = {}) => ({
    product,
    quantity,
    
    // Computed values
    subtotal: product.price * quantity,
    formattedSubtotal: formatCurrency(product.price * quantity),
    
    // Validation
    canIncreaseQuantity: quantity < product.stock,
    exceedsStock: quantity > product.stock,
});
```

### Derived/Computed Models:

For complex UI needs, create specialized view models:

```jsx
// models/orderSummaryModel.js

export const createOrderSummaryModel = (cartItems) => {
    const subtotal = cartItems.reduce(
        (sum, item) => sum + (item.product.price * item.quantity),
        0
    );
    
    const tax = subtotal * 0.08; // 8% tax
    const shipping = subtotal > 50 ? 0 : 5.99; // Free shipping over $50
    const total = subtotal + tax + shipping;

    return {
        subtotal,
        tax,
        shipping,
        total,
        formattedSubtotal: formatCurrency(subtotal),
        formattedTax: formatCurrency(tax),
        formattedShipping: shipping === 0 ? 'FREE' : formatCurrency(shipping),
        formattedTotal: formatCurrency(total),
        itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
        qualifiesForFreeShipping: subtotal >= 50,
        amountUntilFreeShipping: subtotal < 50 ? 50 - subtotal : 0,
    };
};
```

---

## 5️⃣ Complete Data Flow Example

Let's trace a complete e-commerce flow from user action to UI update:

```
User clicks "Add to Cart" button
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  1. COMPONENT: ProductCard                              │
│     handleAddToCart() → calls store action              │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  2. STORE: useCartStore.addItem(product, quantity)      │
│     - Checks if item already exists                     │
│     - Updates quantity or adds new item                 │
│     - Persists to localStorage automatically            │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  3. DERIVED STATE: getTotalItems()                      │
│     - Recalculates cart badge count                     │
│     - Updates cart icon in header                       │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  4. UI UPDATE: Components re-render                     │
│     - Cart badge shows new count                        │
│     - "Add to Cart" button updates state                │
│     - Toast notification appears                        │
└─────────────────────────────────────────────────────────┘
```

### More Complex: Checkout Flow

```
User clicks "Proceed to Checkout"
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  1. PAGE: CheckoutPage                                  │
│     handleCheckout() → validates cart                   │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  2. STORE: useCheckoutStore.processCheckout()           │
│     - Sets isProcessing: true                           │
│     - Reads from useCartStore.getState()                │
│     - Reads from useUserStore.getState()                │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  3. SERVICE: createOrder(orderData)                     │
│     - Calls payment gateway                             │
│     - Calls order creation API                          │
│     - Returns order confirmation                        │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  4. MODEL: mapApiOrderToModel(rawOrder)                 │
│     - Transforms order response                         │
│     - Adds formatted dates, prices                      │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  5. STORE UPDATES: Multiple stores                      │
│     - useCartStore.clearCart()                          │
│     - useOrderStore.addOrder(order)                     │
│     - useCheckoutStore: { isProcessing: false }         │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  6. NAVIGATION: Redirect to confirmation                │
│     navigate('/order-confirmation')                     │
└─────────────────────────────────────────────────────────┘
```

---

## 🔄 Advanced Zustand Patterns

### 1. Slices Pattern (for larger stores)

When a single store gets too large, split into slices:

```jsx
// stores/slices/cartSlice.js
export const createCartSlice = (set, get) => ({
    items: [],
    addItem: (product, quantity) => {
        // ... implementation
    },
    removeItem: (productId) => {
        // ... implementation
    },
});

// stores/slices/wishlistSlice.js
export const createWishlistSlice = (set, get) => ({
    wishlistItems: [],
    addToWishlist: (product) => {
        // ... implementation
    },
});

// stores/useShopStore.js
import { create } from 'zustand';
import { createCartSlice } from './slices/cartSlice';
import { createWishlistSlice } from './slices/wishlistSlice';

export const useShopStore = create((...args) => ({
    ...createCartSlice(...args),
    ...createWishlistSlice(...args),
}));
```

### 2. Immer Middleware (for complex nested state)

```jsx
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export const useProductStore = create(
    immer((set) => ({
        products: [],
        
        // Mutate state directly (Immer handles immutability)
        updateProductStock: (productId, newStock) => {
            set((state) => {
                const product = state.products.find(p => p.id === productId);
                if (product) {
                    product.stock = newStock;
                }
            });
        },
    }))
);
```

### 3. Subscriptions (for side effects)

```jsx
// Listen to cart changes and sync with analytics
useCartStore.subscribe(
    (state) => state.items,
    (items, previousItems) => {
        analytics.track('cart_updated', {
            itemCount: items.length,
            totalValue: items.reduce((sum, item) => sum + item.product.price, 0),
        });
    }
);
```

### 4. Resetting Multiple Stores

```jsx
// utils/resetStores.js
import { useCartStore } from '../stores/useCartStore';
import { useCheckoutStore } from '../stores/useCheckoutStore';
import { useUserStore } from '../stores/useUserStore';

export const resetAllStores = () => {
    useCartStore.getState().reset();
    useCheckoutStore.getState().reset();
    useUserStore.getState().reset();
};

// Use on logout
function LogoutButton() {
    const handleLogout = () => {
        resetAllStores();
        logout();
    };
    
    return <button onClick={handleLogout}>Logout</button>;
}
```

---

## 📋 Quick Reference: Where Does Logic Go?

| Logic Type | Layer | Example |
|------------|-------|---------|
| API URL construction | Service | `${API_BASE_URL}/products` |
| Request/response handling | Service | `fetch()`, error handling |
| Field renaming | Model | `apiProduct.product_name → name` |
| Default values | Model | `stock || 0` |
| Price formatting | Utility | `formatCurrency(price)` |
| UI state (loading, errors) | Store | `isLoading`, `error` |
| Business rules | Model | `isOnSale = salePrice < price` |
| Cart calculations | Model | `subtotal = price * quantity` |
| User interactions | Component | `onClick`, `onChange` |
| Multi-store orchestration | Store/Page | `processCheckout()` coordinates multiple stores |
| Persistence | Store (middleware) | `persist()` middleware |

---

## 📊 Zustand Best Practices Summary

### ✅ DO:

- Split stores by domain (cart, products, user, checkout)
- Use `getState()` to read from other stores
- Use middleware: `persist` for cart, `devtools` for debugging
- Keep stores focused on data and simple actions
- Use selector functions for performance: `useStore((state) => state.items)`
- Create computed values as functions: `getTotalPrice: () => ...`
- Use models to transform API data before storing

### ❌ DON'T:

- Put all state in one giant store
- Directly mutate state without `set()` or `immer`
- Mix business logic and API calls in components
- Store derived state (calculate it in selectors/functions instead)
- Forget to handle loading and error states
- Skip the model layer transformation

---

This architecture ensures:

- **Testability** - Each layer can be tested in isolation
- **Maintainability** - Changes to API don't ripple through UI
- **Scalability** - Easy to add new domains without touching existing code
- **Performance** - Zustand's automatic optimizations prevent unnecessary re-renders
- **Persistence** - Cart and user preferences survive page refreshes
- **Developer Experience** - DevTools integration, clear data flow

---

# Presentation Layer: Component Hierarchy

## 🧬 The 4-Level Component Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│                           PAGES                                  │
│  Route endpoints • Compose organisms • Layout orchestration      │
│  Examples: ProductListPage, CheckoutPage, ProductDetailPage      │
└─────────────────────────────────────────────────────────────────┘
                              │ composes
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         ORGANISMS                                │
│  Self-contained features • Connected to stores independently     │
│  Examples: ShoppingCart, ProductGrid, CheckoutForm               │
└─────────────────────────────────────────────────────────────────┘
                              │ uses
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         MOLECULES                                │
│  Reusable UI combinations • Receive data via props only          │
│  Examples: ProductCard, CartItem, PriceDisplay, SearchBar        │
└─────────────────────────────────────────────────────────────────┘
                              │ uses
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                           ATOMS                                  │
│  Primitive UI elements • Mostly from UI libraries                │
│  Examples: Button, Input, Badge, Spinner, Image, Icon            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 1️⃣ Pages (Route Containers)

**Purpose**: Compose organisms into complete screens. These are the components registered in your router.

**Characteristics**:
- ✅ Registered in router as entry points
- ✅ Define layout/grid structure
- ✅ May trigger initial data fetching on mount
- ✅ Coordinate between organisms when needed
- ❌ Do NOT connect heavily to stores (organisms do that)
- ❌ Do NOT contain complex business logic

### Example: ProductListPage

```jsx
// pages/ProductListPage.jsx

export function ProductListPage() {
    // Minimal store connection - only for cross-organism coordination
    const fetchProducts = useProductStore((state) => state.fetchProducts);
    const initializeFilters = useFilterStore((state) => state.initialize);

    // Initial load orchestration
    useEffect(() => {
        initializeFilters();
        fetchProducts();
    }, []);

    // Pure layout composition of organisms
    return (
        <div className="page-layout">
            {/* Header area */}
            <header className="page-header">
                <SearchBar />           {/* Organism */}
                <CartPreview />         {/* Organism */}
            </header>

            {/* Main content grid */}
            <main className="content-grid">
                <aside className="sidebar">
                    <FilterPanel />     {/* Organism */}
                </aside>

                <section className="products">
                    <ProductGrid />     {/* Organism */}
                </section>
            </main>
        </div>
    );
}
```

### Example: CheckoutPage

```jsx
// pages/CheckoutPage.jsx

export function CheckoutPage() {
    const navigate = useNavigate();
    
    // Read-only access to check if cart is empty
    const cartItems = useCartStore((state) => state.items);
    
    // Redirect if cart is empty
    useEffect(() => {
        if (cartItems.length === 0) {
            navigate('/cart');
        }
    }, [cartItems.length, navigate]);

    return (
        <div className="checkout-layout">
            <div className="checkout-content">
                <CheckoutForm />        {/* Organism */}
            </div>
            <aside className="order-summary">
                <OrderSummary />        {/* Organism */}
            </aside>
        </div>
    );
}
```

---

## 2️⃣ Organisms (Store-Connected Features)

**Purpose**: Self-contained, feature-complete components that independently connect to stores.

**Characteristics**:
- ✅ Connect directly to one or more Zustand stores
- ✅ Manage their own data fetching and side effects
- ✅ Can be dropped into any page without prop drilling
- ✅ Encapsulate a complete "feature" or "section"
- ❌ Do NOT know about page layout
- ❌ Do NOT depend on parent components for data

### Example: ShoppingCart (Organism)

```jsx
// components/features/cart/ShoppingCart.jsx

export const ShoppingCart = () => {
    // Organism connects DIRECTLY to store - no props needed from parent
    const items = useCartStore((state) => state.items);
    const removeItem = useCartStore((state) => state.removeItem);
    const updateQuantity = useCartStore((state) => state.updateQuantity);
    const getTotalPrice = useCartStore((state) => state.getTotalPrice);

    if (items.length === 0) {
        return (
            <div className="empty-cart">
                <p>Your cart is empty</p>
                <Link to="/products">Continue Shopping</Link>
            </div>
        );
    }

    return (
        <div className="shopping-cart">
            <h2>Shopping Cart ({items.length} items)</h2>
            
            {items.map((item) => (
                <CartItem
                    key={item.product.id}
                    item={item}
                    onRemove={removeItem}
                    onUpdateQuantity={updateQuantity}
                />
            ))}

            <div className="cart-total">
                <strong>Total: ${getTotalPrice().toFixed(2)}</strong>
            </div>

            <Link to="/checkout">
                <Button>Proceed to Checkout</Button>
            </Link>
        </div>
    );
};
```

### Example: ProductGrid (Organism)

```jsx
// components/features/products/ProductGrid.jsx

const ProductGrid = () => {
    // Subscribes to specific state slices
    const products = useProductStore((state) => state.products);
    const isLoading = useProductStore((state) => state.isLoading);
    const error = useProductStore((state) => state.error);

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;
    if (products.length === 0) return <EmptyState />;

    return (
        <div className="product-grid">
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}         // Molecule receives data as props
                />
            ))}
        </div>
    );
};
```

### Example: CheckoutForm (Organism)

```jsx
// components/features/checkout/CheckoutForm.jsx

const CheckoutForm = () => {
    const navigate = useNavigate();
    
    // Multiple store connections
    const processCheckout = useCheckoutStore((state) => state.processCheckout);
    const isProcessing = useCheckoutStore((state) => state.isProcessing);
    const user = useUserStore((state) => state.user);
    
    // Local form state
    const [shippingAddress, setShippingAddress] = useState({});
    const [paymentInfo, setPaymentInfo] = useState({});

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            const order = await processCheckout({
                shippingAddress,
                paymentInfo,
            });
            
            navigate(`/order-confirmation/${order.id}`);
        } catch (error) {
            toast.error('Checkout failed. Please try again.');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="checkout-form">
            <ShippingForm 
                value={shippingAddress} 
                onChange={setShippingAddress}
                defaultAddress={user?.address}
            />
            
            <PaymentForm 
                value={paymentInfo} 
                onChange={setPaymentInfo}
            />
            
            <Button 
                type="submit" 
                disabled={isProcessing}
            >
                {isProcessing ? 'Processing...' : 'Place Order'}
            </Button>
        </form>
    );
};
```

---

## 3️⃣ Molecules (Reusable Compositions)

**Purpose**: Combine atoms into reusable UI patterns. Pure presentational - receive ALL data via props.

**Characteristics**:
- ✅ Receive data via props only
- ✅ Emit events via callbacks (`onChange`, `onAdd`, `onRemove`)
- ✅ Reusable across different organisms
- ✅ Can be tested in isolation with mock props
- ❌ Do NOT connect to stores
- ❌ Do NOT fetch data

### Example: ProductCard (Molecule)

```jsx
// components/molecules/ProductCard/ProductCard.jsx

// Pure presentational - all data comes from props
const ProductCard = ({ product }) => {
    // Local action - connects to store (exception for performance)
    const addToCart = useCartStore((state) => state.addItem);
    const addToWishlist = useWishlistStore((state) => state.addItem);
    
    return (
        <div className="product-card">
            <div className="product-image">
                <img src={product.imageUrl} alt={product.name} />
                {product.isOnSale && (
                    <Badge className="sale-badge">
                        {product.discount}% OFF
                    </Badge>
                )}
            </div>

            <div className="product-info">
                <h3>{product.name}</h3>
                
                <PriceDisplay 
                    price={product.price}
                    salePrice={product.salePrice}
                />

                <div className="product-meta">
                    <Rating value={product.rating} />
                    <span>({product.reviewCount} reviews)</span>
                </div>

                <StockIndicator 
                    stock={product.stock}
                    isLowStock={product.isLowStock}
                />
            </div>

            <div className="product-actions">
                <Button 
                    onClick={() => addToCart(product, 1)}
                    disabled={!product.isInStock}
                >
                    Add to Cart
                </Button>
                
                <IconButton 
                    onClick={() => addToWishlist(product)}
                    icon="heart"
                />
            </div>
        </div>
    );
};
```

### Example: CartItem (Molecule)

```jsx
// components/molecules/CartItem/CartItem.jsx

const CartItem = ({ item, onRemove, onUpdateQuantity }) => {
    const { product, quantity } = item;

    return (
        <div className="cart-item">
            <img src={product.imageUrl} alt={product.name} />
            
            <div className="item-details">
                <h4>{product.name}</h4>
                <p>{product.formattedPrice}</p>
            </div>

            <QuantitySelector
                value={quantity}
                onChange={(newQty) => onUpdateQuantity(product.id, newQty)}
                max={product.stock}
            />

            <div className="item-subtotal">
                ${(product.price * quantity).toFixed(2)}
            </div>

            <IconButton
                icon="trash"
                onClick={() => onRemove(product.id)}
                variant="danger"
            />
        </div>
    );
};
```

### Example: SearchBar (Molecule)

```jsx
// components/molecules/SearchBar/SearchBar.jsx

const SearchBar = () => {
    // Exception: connects to store for performance/convenience
    const searchQuery = useProductStore((state) => state.searchQuery);
    const setSearchQuery = useProductStore((state) => state.setSearchQuery);
    const fetchProducts = useProductStore((state) => state.fetchProducts);
    
    const [localQuery, setLocalQuery] = useState(searchQuery);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSearchQuery(localQuery);
        fetchProducts(localQuery);
    };

    return (
        <form onSubmit={handleSubmit} className="search-bar">
            <Input
                type="search"
                placeholder="Search products..."
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
            />
            <Button type="submit">
                <Icon name="search" />
            </Button>
        </form>
    );
};
```

---

## 4️⃣ Atoms (Primitive UI Elements)

**Purpose**: The smallest UI building blocks. Mostly imported from UI libraries.

**Sources**:
- **From UI Libraries** (React-Bootstrap, MUI, Chakra, etc.):
  - `Button`, `Input`, `Select`, `Checkbox`
  - `Badge`, `Tooltip`, `Spinner`, `Alert`
  - `Modal`, `Dropdown`, `Tabs`
- **Custom Atoms** (when library doesn't provide):
  - Custom icon wrappers
  - Branded components
  - Specialized inputs

### Example: Using Atoms in Molecules

```jsx
// Atoms from React-Bootstrap
import { Button, Form, Badge, Spinner, Image } from "react-bootstrap";
import { FaShoppingCart, FaHeart, FaTrash } from "react-icons/fa";

// Molecule composed of atoms
const ProductActions = ({ onAddToCart, onAddToWishlist, isLoading }) => (
    <div className="product-actions">
        <Button 
            variant="primary" 
            onClick={onAddToCart}
            disabled={isLoading}
        >
            {isLoading ? (
                <Spinner size="sm" />
            ) : (
                <>
                    <FaShoppingCart /> Add to Cart
                </>
            )}
        </Button>
        
        <Button 
            variant="outline-secondary"
            onClick={onAddToWishlist}
        >
            <FaHeart /> Save
        </Button>
    </div>
);
```

---

## 📊 Summary: Store Connection Rules

| Level | Connects to Store? | Receives Props? | Example |
|-------|-------------------|-----------------|---------|
| **Page** | Minimal (orchestration only) | From router | `ProductListPage`, `CheckoutPage` |
| **Organism** | ✅ Yes, independently | Minimal/none | `ShoppingCart`, `ProductGrid` |
| **Molecule** | ❌ No (rare exceptions) | ✅ Yes, all data | `ProductCard`, `CartItem` |
| **Atom** | ❌ Never | ✅ Yes | `Button`, `Input`, `Badge` |

---

## 🔄 Data Flow in This Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│                   PAGE (ProductListPage)                         │
│  - Defines layout grid                                           │
│  - Triggers initial fetchProducts()                              │
└─────────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌──────────────┐    ┌──────────────────┐    ┌────────────────┐
│ FilterPanel  │    │  ProductGrid     │    │ ShoppingCart   │
│  ORGANISM    │    │   ORGANISM       │    │   ORGANISM     │
├──────────────┤    ├──────────────────┤    ├────────────────┤
│useFilterStore│◄───┼──►useProductStore│◄───┼──►useCartStore │
└──────────────┘    └──────────────────┘    └────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌──────────────┐    ┌──────────────────┐    ┌────────────────┐
│FilterOption  │    │   ProductCard    │    │   CartItem     │
│  MOLECULE    │    │    MOLECULE      │    │   MOLECULE     │
│ (via props)  │    │   (via props)    │    │  (via props)   │
└──────────────┘    └──────────────────┘    └────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌──────────────────────────────────────────────────────────────┐
│                          ATOMS                                │
│  Button, Input, Badge, Image, Spinner, Icon                  │
│  (from React-Bootstrap, react-icons)                         │
└──────────────────────────────────────────────────────────────┘
```

---

## 📁 E-Commerce Folder Structure

```
src/
├── pages/                      # Route entry points
│   ├── ProductListPage.jsx
│   ├── ProductDetailPage.jsx
│   ├── CartPage.jsx
│   ├── CheckoutPage.jsx
│   └── OrderConfirmationPage.jsx
│
├── components/
│   ├── features/               # ORGANISMS (store-connected)
│   │   ├── products/
│   │   │   ├── ProductGrid.jsx
│   │   │   └── ProductFilter.jsx
│   │   ├── cart/
│   │   │   ├── ShoppingCart.jsx
│   │   │   └── CartPreview.jsx
│   │   ├── checkout/
│   │   │   ├── CheckoutForm.jsx
│   │   │   └── OrderSummary.jsx
│   │   └── user/
│   │       └── UserProfile.jsx
│   │
│   ├── molecules/              # MOLECULES (props-based)
│   │   ├── ProductCard/
│   │   │   ├── ProductCard.jsx
│   │   │   └── ProductCard.module.scss
│   │   ├── CartItem/
│   │   ├── PriceDisplay/
│   │   ├── SearchBar/
│   │   └── QuantitySelector/
│   │
│   └── atoms/                  # Custom ATOMS (if any)
│       └── LoadingSpinner.jsx
│
├── stores/                     # Zustand stores
│   ├── useProductStore.js
│   ├── useCartStore.js
│   ├── useCheckoutStore.js
│   ├── useUserStore.js
│   └── useOrderStore.js
│
├── services/                   # API layer
│   ├── productService.js
│   ├── orderService.js
│   └── paymentService.js
│
├── models/                     # Data transformation
│   ├── productModel.js
│   ├── cartItemModel.js
│   └── orderModel.js
│
├── utils/                      # Helper functions
│   ├── formatCurrency.js
│   └── validateForm.js
│
└── styles/
    ├── global.scss
    └── variables.scss
```

---

## 🛠️ Tech Stack Integration

- **Vite**: Fast dev server, HMR, build optimizations
- **React 19**: Latest features, concurrent rendering
- **React Router**: HashRouter or BrowserRouter for routing
- **Zustand**: Lightweight state management (3kb)
- **Axios or Fetch**: HTTP client for API calls
- **React-Bootstrap or MUI**: UI component library (atoms)
- **React Icons**: Icon library (fa, md, etc.)
- **SCSS/CSS Modules**: Scoped styling

---

This architecture ensures:
- **Organisms are self-sufficient** - Drop them anywhere, they work
- **Pages are simple** - Just layout composition
- **Molecules are reusable** - Test and use anywhere
- **Atoms come from libraries** - Don't reinvent the wheel
- **Zustand handles state** - Simple, performant, persistent
- **Clear data flow** - Easy to trace and debug