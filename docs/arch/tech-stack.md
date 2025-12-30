# Supabase E-Commerce Stack - Essential Libraries

A curated list of libraries that pair perfectly with Supabase for building e-commerce applications quickly and efficiently.

---

## Project Notes (Nura / MVP Constraints)

This file contains **general recommendations and examples**. In this project, the constitution overrides any conflicting suggestion:

- **No authentication in MVP**: do not add `@supabase/auth-helpers-*` or auth UI libraries.
- **WhatsApp checkout only**: do not add Stripe/PayPal/payment SDKs in MVP.
- **TypeScript-first**: prefer `.ts`/`.tsx` in project code.
- **Mobile-first performance**: prefer lighter dependencies; avoid “library sprawl”.

For the project-specific, constitution-aligned standard version of this doc, use:
- `docs/standards/tech-stack.md`

## 🎯 Quick Library Reference

| Category | Recommended | Alternative | Purpose |
|----------|------------|-------------|---------|
| **State Management** | Zustand | Jotai, Redux | Global state |
| **Data Fetching** | React Query | SWR | Caching & sync |
| **Forms** | React Hook Form + Zod | Formik | Validation |
| **Checkout (MVP)** | WhatsApp link generation (no SDK) | N/A | wa.me + message composition |
| **Icons** | Lucide React | React Icons | UI icons |
| **Images** | react-lazy-load | next/image | Optimization |
| **Currency** | dinero.js | Intl.NumberFormat | Money math |
| **Notifications** | Sonner | React Hot Toast | Alerts |
| **Dates** | date-fns | dayjs | Formatting |
| **Animations** | Framer Motion | React Spring | Transitions |
| **SSR Framework** | Next.js | Remix, Astro | SEO & performance |

---

## 🚀 Speed Run: Essential Installation

```bash
# Core Supabase
npm install @supabase/supabase-js

# Data & State
npm install @tanstack/react-query zustand

# Forms
npm install react-hook-form zod @hookform/resolvers

# UI & Media
npm install lucide-react react-lazy-load-image-component

# Currency & Dates
npm install dinero.js @dinero.js/currencies date-fns

# Utilities
npm install sonner clsx

# Development
npm install -D supabase typescript
```

---

## 🔑 Core Supabase Libraries

### 1. **@supabase/supabase-js** (Required)
Main Supabase client for database, auth, storage, and realtime.

```bash
npm install @supabase/supabase-js
```

```javascript
// lib/supabase.js
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

### 2. Authentication libraries (Not used in MVP)

This project’s MVP constitution explicitly forbids authentication flows.

- Do **not** add `@supabase/auth-helpers-*` or auth UI packages in Phase 1.
- Anonymous carts use `short_id` and WhatsApp conversation for customer details.

---

## 🔄 Data Fetching & Caching

### 4. **@tanstack/react-query** (Highly Recommended)
Perfect companion to Supabase - handles caching, refetching, optimistic updates.

```bash
npm install @tanstack/react-query
```

```javascript
// hooks/useProducts.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useProducts(filters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      let query = supabase.from('products').select('*');
      
      if (filters?.category) {
        query = query.eq('category', filters.category);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ productId, quantity }) => {
      const { data, error } = await supabase
        .from('cart_items')
        .insert({ product_id: productId, quantity });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Invalidate and refetch cart
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}
```

**Why React Query + Supabase?**
- Automatic background refetching
- Optimistic updates for cart
- Smart caching (reduce DB calls)
- Built-in loading/error states
- Pagination support

---

## 📝 Forms & Validation

### 5. **react-hook-form** + **zod**
Lightweight form handling with schema validation.

```bash
npm install react-hook-form zod @hookform/resolvers
```

```javascript
// components/CheckoutForm.jsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const checkoutSchema = z.object({
  email: z.string().email(),
  address: z.string().min(10),
  city: z.string().min(2),
  zipCode: z.string().regex(/^\d{5}$/),
});

function CheckoutForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(checkoutSchema),
  });

  const onSubmit = async (data) => {
    // MVP note: this project does not collect checkout details via forms.
    // Prefer generating a WhatsApp message/link and continuing the conversation there.
    // If you keep a form for convenience, store only what is constitutionally allowed.
    const { error } = await supabase.from('orders').insert({ ...data });
    
    if (error) {
      toast.error('Order failed');
    } else {
      toast.success('Order placed!');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} />
      {errors.email && <span>{errors.email.message}</span>}
      
      <input {...register('address')} />
      {errors.address && <span>{errors.address.message}</span>}
      
      <button type="submit">Place Order</button>
    </form>
  );
}
```

**Benefits:**
- Type-safe validation
- Automatic error handling
- Minimal re-renders (better performance)
- Works great with Supabase inserts/updates

---

## 💳 Payments (Not in MVP)

This project’s MVP uses **WhatsApp checkout only**. Do not add payment SDKs or payment intent flows in Phase 1.

---

## 📸 Image Handling

### 7. **react-dropzone**
Easy file uploads for product images.

```bash
npm install react-dropzone
```

```javascript
import { useDropzone } from 'react-dropzone';

function ProductImageUpload({ onUpload }) {
  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 5,
    onDrop: async (acceptedFiles) => {
      for (const file of acceptedFiles) {
        const fileName = `${Date.now()}_${file.name}`;
        
        const { data, error } = await supabase.storage
          .from('product-images')
          .upload(fileName, file);

        if (!error) {
          const publicUrl = supabase.storage
            .from('product-images')
            .getPublicUrl(fileName).data.publicUrl;
          
          onUpload(publicUrl);
        }
      }
    },
  });

  return (
    <div {...getRootProps()} className="dropzone">
      <input {...getInputProps()} />
      <p>Drag images here or click to select</p>
    </div>
  );
}
```

### 8. **react-image-crop** (Optional)
For allowing users to crop product images before upload.

```bash
npm install react-image-crop
```

---

## 🔔 Notifications & Toasts

### 9. **sonner** or **react-hot-toast**
Beautiful toast notifications for order confirmations, errors, etc.

```bash
npm install sonner
```

```javascript
// App.jsx
import { Toaster, toast } from 'sonner';

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <YourApp />
    </>
  );
}

// In components
import { toast } from 'sonner';

function AddToCartButton({ product }) {
  const addToCart = useAddToCart();
  
  const handleAdd = async () => {
    await addToCart.mutateAsync({ productId: product.id, quantity: 1 });
    toast.success(`${product.name} added to cart!`);
  };
  
  return <button onClick={handleAdd}>Add to Cart</button>;
}
```

---

## 📅 Date & Time

### 10. **date-fns**
Modern, lightweight alternative to moment.js.

```bash
npm install date-fns
```

```javascript
import { formatDistance, format } from 'date-fns';

function OrderHistory({ order }) {
  return (
    <div>
      <p>Ordered {formatDistance(new Date(order.created_at), new Date(), { addSuffix: true })}</p>
      <p>Expected delivery: {format(new Date(order.delivery_date), 'PPP')}</p>
    </div>
  );
}
```

---

## 🎨 Icons

### 11. **lucide-react** (Recommended)
Modern, beautiful, tree-shakeable icons with consistent design.

```bash
npm install lucide-react
```

```javascript
import { ShoppingCart, Heart, Search, User, Trash2, Plus, Minus, Star } from 'lucide-react';

function ProductCard({ product }) {
  return (
    <div className="product-card">
      <button className="wishlist-btn">
        <Heart size={20} />
      </button>
      
      <img src={product.imageUrl} alt={product.name} />
      
      <div className="rating">
        {[...Array(5)].map((_, i) => (
          <Star 
            key={i} 
            size={16} 
            fill={i < product.rating ? "gold" : "none"}
          />
        ))}
      </div>
      
      <button className="add-to-cart">
        <ShoppingCart size={18} />
        Add to Cart
      </button>
    </div>
  );
}

function CartItem({ item, onUpdateQuantity, onRemove }) {
  return (
    <div className="cart-item">
      <button onClick={() => onUpdateQuantity(item.quantity - 1)}>
        <Minus size={16} />
      </button>
      <span>{item.quantity}</span>
      <button onClick={() => onUpdateQuantity(item.quantity + 1)}>
        <Plus size={16} />
      </button>
      <button onClick={onRemove}>
        <Trash2 size={18} />
      </button>
    </div>
  );
}
```

**Why Lucide?**
- 🎯 1000+ icons, consistently designed
- 🌲 Tree-shakeable (only imports used icons)
- 📦 Small bundle size (~1KB per icon)
- 🎨 Customizable size, color, stroke width
- 🔄 Active maintenance

### Alternative: **react-icons**
All-in-one library with multiple icon sets (FontAwesome, Material, Bootstrap, etc.)

```bash
npm install react-icons
```

```javascript
import { FaShoppingCart, FaHeart, FaTrash } from 'react-icons/fa';
import { MdSearch, MdStar } from 'react-icons/md';
import { AiOutlinePlus, AiOutlineMinus } from 'react-icons/ai';

function Header() {
  return (
    <nav>
      <FaShoppingCart size={24} />
      <MdSearch size={24} />
      <FaHeart size={24} />
    </nav>
  );
}
```

**Comparison:**

| Feature | Lucide React | React Icons |
|---------|-------------|-------------|
| Bundle Size | Smaller | Larger |
| Icon Count | 1000+ | 10,000+ |
| Design Consistency | High | Varies by set |
| Tree-shaking | Excellent | Good |
| Best For | Modern, cohesive design | Need specific icon sets |

**Recommendation:** Use **lucide-react** for better performance and consistency, unless you need specific icons from FontAwesome or Material Design.

---

## 🖼️ Image Handling & Optimization

### 12. **react-lazy-load-image-component**
Lazy load product images for better performance.

```bash
npm install react-lazy-load-image-component
```

```javascript
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';

function ProductImage({ product }) {
  return (
    <LazyLoadImage
      src={product.imageUrl}
      alt={product.name}
      effect="blur"
      placeholderSrc={product.thumbnailUrl}
      width={300}
      height={300}
    />
  );
}
```

### 13. **plaiceholder** (for blur placeholders)
Generate beautiful blur placeholders from images.

```bash
npm install plaiceholder sharp
```

```javascript
// Server-side (in API route or during build)
import { getPlaiceholder } from 'plaiceholder';

export async function generatePlaceholder(imageUrl) {
  const buffer = await fetch(imageUrl).then(res => res.arrayBuffer());
  const { base64 } = await getPlaiceholder(Buffer.from(buffer));
  return base64;
}

// Client-side
function ProductImage({ product }) {
  return (
    <div className="image-container">
      <img
        src={product.imageUrl}
        alt={product.name}
        style={{
          backgroundImage: `url(${product.placeholderBase64})`,
          backgroundSize: 'cover',
        }}
      />
    </div>
  );
}
```

### 14. **react-image-gallery**
Beautiful product image carousels with thumbnails.

```bash
npm install react-image-gallery
```

```javascript
import ImageGallery from 'react-image-gallery';
import 'react-image-gallery/styles/css/image-gallery.css';

function ProductGallery({ product }) {
  const images = product.images.map(img => ({
    original: img.url,
    thumbnail: img.thumbnailUrl,
  }));

  return (
    <ImageGallery 
      items={images}
      showPlayButton={false}
      showFullscreenButton={true}
    />
  );
}
```

### 15. **sharp** (Server-side image processing)
For Supabase Edge Functions or build-time image optimization.

```bash
npm install sharp
```

```typescript
// supabase/functions/optimize-image/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import sharp from 'npm:sharp@0.32.0';

serve(async (req) => {
  const { imageUrl, width, height } = await req.json();
  
  const response = await fetch(imageUrl);
  const buffer = await response.arrayBuffer();
  
  const optimized = await sharp(Buffer.from(buffer))
    .resize(width, height, { fit: 'cover' })
    .webp({ quality: 80 })
    .toBuffer();
  
  return new Response(optimized, {
    headers: { 'Content-Type': 'image/webp' },
  });
});
```

**Image Optimization Strategy:**

```javascript
// services/imageService.js
export const getOptimizedImageUrl = (supabaseUrl, size = 'medium') => {
  const sizes = {
    thumbnail: { width: 150, height: 150 },
    medium: { width: 500, height: 500 },
    large: { width: 1200, height: 1200 },
  };
  
  // Use Supabase transformation if available
  return `${supabaseUrl}?width=${sizes[size].width}&height=${sizes[size].height}`;
};

// Or use Edge Function
export const getProcessedImage = async (imageUrl, size) => {
  const { data } = await supabase.functions.invoke('optimize-image', {
    body: { imageUrl, ...sizes[size] },
  });
  return data;
};
```

---

## 💰 Currency Handling

### 16. **dinero.js** (Recommended)
Safe, precise currency calculations (avoids floating point errors).

```bash
npm install dinero.js
```

```javascript
import { Dinero, dinero, toDecimal, add, multiply } from 'dinero.js';
import { USD } from '@dinero.js/currencies';

// Create currency amounts
const price = dinero({ amount: 2999, currency: USD }); // $29.99

// Safe calculations
const quantity = 3;
const subtotal = multiply(price, quantity);

// Formatting
const formatted = toDecimal(price); // "29.99"

// Cart total calculation
function calculateCartTotal(items) {
  const subtotal = items.reduce((total, item) => {
    const itemPrice = dinero({ amount: item.product.priceInCents, currency: USD });
    const itemTotal = multiply(itemPrice, item.quantity);
    return add(total, itemTotal);
  }, dinero({ amount: 0, currency: USD }));
  
  const tax = multiply(subtotal, { amount: 8, scale: 2 }); // 8% tax
  const total = add(subtotal, tax);
  
  return {
    subtotal: toDecimal(subtotal),
    tax: toDecimal(tax),
    total: toDecimal(total),
  };
}
```

**Database Schema for Currency:**
```sql
-- Store prices as integers (cents) to avoid floating point errors
CREATE TABLE products (
  id UUID PRIMARY KEY,
  name TEXT,
  price_cents INTEGER NOT NULL, -- Store as 2999 for $29.99
  currency TEXT DEFAULT 'USD',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 17. **Intl.NumberFormat** (Built-in, lighter alternative)
Native JavaScript API for currency formatting.

```javascript
// utils/currency.js
export const formatCurrency = (amountInCents, locale = 'en-US', currency = 'USD') => {
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  });
  
  return formatter.format(amountInCents / 100);
};

// Usage
formatCurrency(2999); // "$29.99"
formatCurrency(2999, 'es-ES', 'EUR'); // "29,99 €"

// With React component
function PriceDisplay({ priceInCents, salePrice }) {
  return (
    <div className="price">
      {salePrice && (
        <span className="original-price">
          {formatCurrency(priceInCents)}
        </span>
      )}
      <span className="current-price">
        {formatCurrency(salePrice || priceInCents)}
      </span>
    </div>
  );
}
```

### Complete Currency Model:

```javascript
// models/priceModel.js
import { dinero, toDecimal, add, multiply } from 'dinero.js';
import { USD } from '@dinero.js/currencies';

export const createPriceModel = ({ priceInCents, salePriceInCents = null, currency = USD }) => {
  const price = dinero({ amount: priceInCents, currency });
  const salePrice = salePriceInCents 
    ? dinero({ amount: salePriceInCents, currency }) 
    : null;

  const currentPrice = salePrice || price;
  
  return {
    priceInCents,
    salePriceInCents,
    
    // Formatted strings
    displayPrice: formatCurrency(priceInCents),
    displaySalePrice: salePriceInCents ? formatCurrency(salePriceInCents) : null,
    
    // Calculations
    isOnSale: !!salePrice,
    discount: salePrice 
      ? Math.round(((priceInCents - salePriceInCents) / priceInCents) * 100)
      : 0,
    savings: salePrice
      ? formatCurrency(priceInCents - salePriceInCents)
      : null,
    
    // For calculations
    getCurrentPrice: () => currentPrice,
    calculateTotal: (quantity) => toDecimal(multiply(currentPrice, quantity)),
  };
};

function formatCurrency(amountInCents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amountInCents / 100);
}
```

**Best Practices:**
- ✅ Always store prices as integers (cents) in database
- ✅ Use dinero.js for calculations
- ✅ Use Intl.NumberFormat for display
- ✅ Never use `parseFloat` or regular math for money
- ✅ Support multiple currencies from day one

---

## 🎨 UI Utilities

### 18. **clsx** or **classnames**
Conditional class name builder.

```bash
npm install clsx
```

```javascript
import clsx from 'clsx';

function ProductCard({ product, isSelected }) {
  return (
    <div className={clsx(
      'product-card',
      isSelected && 'product-card--selected',
      product.isOnSale && 'product-card--sale'
    )}>
      {product.name}
    </div>
  );
}
```

### 19. **lodash-es** (Tree-shakeable)
Utility functions for data manipulation.

```bash
npm install lodash-es
```

```javascript
import { groupBy, sortBy, uniqBy } from 'lodash-es';

// Group products by category
const productsByCategory = groupBy(products, 'category');

// Sort by price
const sortedProducts = sortBy(products, 'price');

// Remove duplicate items
const uniqueItems = uniqBy(cartItems, 'product_id');
```

---

## ✨ Animations

### 20. **framer-motion**
Smooth animations for cart, modals, page transitions.

```bash
npm install framer-motion
```

```javascript
import { motion, AnimatePresence } from 'framer-motion';

function ShoppingCart({ isOpen }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          className="cart-sidebar"
        >
          {/* Cart content */}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ProductCard({ product }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="product-card"
    >
      {product.name}
    </motion.div>
  );
}
```

---

## 🔍 Search & Filtering

### 21. **fuse.js**
Lightweight fuzzy search (client-side).

```bash
npm install fuse.js
```

```javascript
import Fuse from 'fuse.js';

function useProductSearch(products, query) {
  const fuse = new Fuse(products, {
    keys: ['name', 'description', 'category'],
    threshold: 0.3,
  });

  if (!query) return products;
  return fuse.search(query).map(result => result.item);
}
```

**Note:** For server-side search, use Supabase's built-in full-text search:
```javascript
const { data } = await supabase
  .from('products')
  .select()
  .textSearch('name', query);
```

---

## 🧪 Development Tools

### 22. **Supabase CLI**
Local development, migrations, type generation.

```bash
npm install supabase --save-dev
# or install globally
npm install -g supabase
```

```bash
# Initialize project
supabase init

# Start local Supabase (Docker required)
supabase start

# Generate TypeScript types from your schema
supabase gen types typescript --local > src/types/database.types.ts
```

**Use generated types with Supabase client:**
```typescript
import { Database } from './types/database.types';

export const supabase = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// Now you get full type safety!
const { data } = await supabase.from('products').select('*');
// data is typed as Database['public']['Tables']['products']['Row'][]
```

---

## 🚀 Server-Side Rendering (SSR) for SEO & SEM

For e-commerce, SSR is **critical** for:
- ✅ SEO: Google can crawl product pages properly
- ✅ SEM: Better ad landing page performance
- ✅ Social sharing: Proper Open Graph previews
- ✅ First paint: Faster initial load

### Option 1: Next.js (Recommended - Most Popular)

**Migrate from Vite to Next.js** for the best SSR experience.

```bash
npm install next@latest react@latest react-dom@latest
```

**Project Structure:**
```
app/                        # Next.js App Router
├── layout.tsx              # Root layout
├── page.tsx                # Home page (/)
├── products/
│   ├── page.tsx            # /products
│   └── [id]/
│       └── page.tsx        # /products/[id]
├── cart/
│   └── page.tsx
└── checkout/
    └── page.tsx
```

**Example Product Page (SSR with Supabase):**

```typescript
// app/products/[id]/page.tsx
import { createClient } from '@supabase/supabase-js';
import { Metadata } from 'next';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Generate metadata for SEO (runs on server)
export async function generateMetadata({ params }): Promise<Metadata> {
  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!product) {
    return { title: 'Product Not Found' };
  }

  return {
    title: `${product.name} - Your Store`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [product.image_url],
      type: 'product',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description,
      images: [product.image_url],
    },
    other: {
      'product:price:amount': product.price_cents / 100,
      'product:price:currency': 'USD',
    },
  };
}

// Server-side data fetching
export default async function ProductPage({ params }) {
  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!product) {
    return <div>Product not found</div>;
  }

  return (
    <div>
      <h1>{product.name}</h1>
      <img src={product.image_url} alt={product.name} />
      <p>{product.description}</p>
      <span>${product.price_cents / 100}</span>
      
      {/* Client component for interactivity */}
      <AddToCartButton productId={product.id} />
    </div>
  );
}

// Generate static params for all products (ISR)
export async function generateStaticParams() {
  const { data: products } = await supabase
    .from('products')
    .select('id');

  return products?.map(product => ({
    id: product.id,
  })) || [];
}
```

**Product List with SSR:**

```typescript
// app/products/page.tsx
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const revalidate = 60; // Revalidate every 60 seconds (ISR)

export default async function ProductsPage({ searchParams }) {
  const category = searchParams.category || null;
  
  let query = supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (category) {
    query = query.eq('category', category);
  }

  const { data: products } = await query;

  return (
    <div>
      <h1>Products</h1>
      <div className="product-grid">
        {products?.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
```

**Next.js Configuration for Supabase:**

```javascript
// next.config.js
module.exports = {
  images: {
    domains: ['your-supabase-project.supabase.co'],
  },
  experimental: {
    serverActions: true, // For form submissions
  },
};
```

**Benefits of Next.js:**
- ✅ Built-in SSR and SSG
- ✅ Automatic code splitting
- ✅ Image optimization
- ✅ API routes (for webhooks)
- ✅ Middleware (for auth)
- ✅ Great DX with App Router

---

### Option 2: Remix (Modern Alternative)

Remix is another excellent choice for SSR with great data loading patterns.

```bash
npx create-remix@latest
```

**Product Page with Remix:**

```typescript
// app/routes/products.$id.tsx
import { json, LoaderFunctionArgs, MetaFunction } from '@remix-run/node';
import { useLoaderData } from '@remix-run/react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

// SEO meta tags
export const meta: MetaFunction<typeof loader> = ({ data }) => {
  return [
    { title: `${data.product.name} - Your Store` },
    { name: 'description', content: data.product.description },
    { property: 'og:title', content: data.product.name },
    { property: 'og:image', content: data.product.image_url },
  ];
};

// Server-side loader
export async function loader({ params }: LoaderFunctionArgs) {
  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!product) {
    throw new Response('Not Found', { status: 404 });
  }

  return json({ product });
}

// Component
export default function ProductPage() {
  const { product } = useLoaderData<typeof loader>();

  return (
    <div>
      <h1>{product.name}</h1>
      <img src={product.image_url} alt={product.name} />
      <p>{product.description}</p>
      <AddToCartButton productId={product.id} />
    </div>
  );
}
```

**Benefits of Remix:**
- ✅ Excellent data loading patterns
- ✅ Progressive enhancement
- ✅ Built-in error boundaries
- ✅ Great TypeScript support

---

### Option 3: Vite SSR (Manual Setup)

If you want to stick with Vite, you can add SSR manually with React Router.

**Install Dependencies:**

```bash
npm install react-router-dom @remix-run/router
npm install -D vite-plugin-ssr
```

**Basic SSR Setup:**

```javascript
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import ssr from 'vite-plugin-ssr/plugin';

export default defineConfig({
  plugins: [react(), ssr()],
});
```

```typescript
// pages/products/_id.page.tsx
import { createClient } from '@supabase/supabase-js';

export { Page };

// Server-side data fetching
export async function onBeforeRender(pageContext) {
  const { id } = pageContext.routeParams;
  
  const supabase = createClient(
    process.env.VITE_SUPABASE_URL!,
    process.env.VITE_SUPABASE_ANON_KEY!
  );

  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  return {
    pageContext: {
      pageProps: { product },
      documentProps: {
        title: product.name,
        description: product.description,
      },
    },
  };
}

function Page({ product }) {
  return (
    <div>
      <h1>{product.name}</h1>
      <img src={product.image_url} alt={product.name} />
    </div>
  );
}
```

**Note:** Vite SSR requires more manual setup and is less common in production.

---

### Option 4: Astro (Hybrid Approach)

Astro allows you to build mostly static sites with React islands for interactivity.

```bash
npm create astro@latest
```

```astro
---
// src/pages/products/[id].astro
import { createClient } from '@supabase/supabase-js';
import ProductDetails from '../../components/ProductDetails.tsx';

const { id } = Astro.params;

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const { data: product } = await supabase
  .from('products')
  .select('*')
  .eq('id', id)
  .single();
---

<html>
  <head>
    <title>{product.name} - Your Store</title>
    <meta name="description" content={product.description} />
    <meta property="og:title" content={product.name} />
    <meta property="og:image" content={product.image_url} />
  </head>
  <body>
    <h1>{product.name}</h1>
    <img src={product.image_url} alt={product.name} />
    <p>{product.description}</p>
    
    <!-- Interactive React component -->
    <ProductDetails client:load product={product} />
  </body>
</html>
```

---

## 📊 SSR Comparison Table

| Framework | Difficulty | Performance | DX | Supabase Support | Best For |
|-----------|-----------|-------------|----|--------------------|----------|
| **Next.js** | Easy | Excellent | Excellent | ✅ Native | Full e-commerce |
| **Remix** | Medium | Excellent | Great | ✅ Good | Modern apps |
| **Vite SSR** | Hard | Good | Good | ⚠️ Manual | Custom needs |
| **Astro** | Easy | Best | Great | ✅ Good | Content-heavy |

---

## 🎯 SEO Optimization Checklist

### 1. **Meta Tags (Critical)**

```typescript
// In Next.js App Router
export const metadata = {
  title: 'Product Name',
  description: 'Product description',
  
  // Open Graph (Facebook, LinkedIn)
  openGraph: {
    title: 'Product Name',
    description: 'Product description',
    images: ['/product-image.jpg'],
    url: 'https://yourstore.com/products/123',
    type: 'product',
  },
  
  // Twitter
  twitter: {
    card: 'summary_large_image',
    title: 'Product Name',
    description: 'Product description',
    images: ['/product-image.jpg'],
  },
  
  // Additional product schema
  other: {
    'product:price:amount': '29.99',
    'product:price:currency': 'USD',
    'product:availability': 'in stock',
  },
};
```

### 2. **Structured Data (JSON-LD)**

```typescript
// components/ProductSchema.tsx
export function ProductSchema({ product }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.image_url,
    description: product.description,
    sku: product.sku,
    offers: {
      '@type': 'Offer',
      price: product.price_cents / 100,
      priceCurrency: 'USD',
      availability: product.stock > 0 
        ? 'https://schema.org/InStock' 
        : 'https://schema.org/OutOfStock',
      url: `https://yourstore.com/products/${product.id}`,
    },
    aggregateRating: product.rating_count > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: product.avg_rating,
      reviewCount: product.rating_count,
    } : undefined,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
```

### 3. **Sitemap Generation**

```typescript
// app/sitemap.ts (Next.js)
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default async function sitemap() {
  const { data: products } = await supabase
    .from('products')
    .select('id, updated_at');

  const productUrls = products?.map(product => ({
    url: `https://yourstore.com/products/${product.id}`,
    lastModified: product.updated_at,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  })) || [];

  return [
    {
      url: 'https://yourstore.com',
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: 'https://yourstore.com/products',
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
    ...productUrls,
  ];
}
```

### 4. **robots.txt**

```typescript
// app/robots.ts (Next.js)
export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/checkout/'],
    },
    sitemap: 'https://yourstore.com/sitemap.xml',
  };
}
```

### 5. **Performance Optimization**

```typescript
// next.config.js
module.exports = {
  images: {
    domains: ['your-supabase-project.supabase.co'],
    formats: ['image/avif', 'image/webp'], // Modern formats
  },
  
  // Enable compression
  compress: true,
  
  // Optimize fonts
  optimizeFonts: true,
};
```

---

## 🚀 Recommended Path for E-Commerce

**For serious e-commerce, migrate to Next.js:**

1. **SEO is critical** - Next.js provides best-in-class SSR
2. **Image optimization** - Built-in `next/image` component
3. **API routes** - Handle webhooks, payment callbacks
4. **Middleware** - Auth protection, redirects
5. **ISR (Incremental Static Regeneration)** - Fast pages that stay fresh
6. **Large ecosystem** - More examples, plugins, tutorials

**Migration Steps:**

```bash
# 1. Create new Next.js app
npx create-next-app@latest my-store --typescript

# 2. Install Supabase
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs

# 3. Copy your components
# - Move pages/ to app/
# - Move components/ as-is
# - Update imports

# 4. Update data fetching
# - Convert useEffect + fetch → Server Components
# - Convert React Query → Server Components or Route Handlers
```

---

## 📦 Complete Package.json Example

### For Vite + React (Current Setup)

```json
{
  "name": "supabase-ecommerce",
  "version": "1.0.0",
  "type": "module",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    
    "@supabase/supabase-js": "^2.39.0",
    "@supabase/auth-helpers-react": "^0.4.2",
    "@supabase/auth-ui-react": "^0.4.6",
    "@supabase/auth-ui-shared": "^0.1.8",
    
    "@tanstack/react-query": "^5.14.2",
    
    "zustand": "^4.4.7",
    
    "react-hook-form": "^7.49.2",
    "zod": "^3.22.4",
    "@hookform/resolvers": "^3.3.3",
    
    "@stripe/stripe-js": "^2.4.0",
    "@stripe/react-stripe-js": "^2.4.0",
    
    "react-dropzone": "^14.2.3",
    "react-image-crop": "^11.0.5",
    "react-lazy-load-image-component": "^1.6.0",
    "react-image-gallery": "^1.3.0",
    
    "sonner": "^1.3.1",
    
    "date-fns": "^3.0.6",
    
    "dinero.js": "^2.0.0-alpha.14",
    "@dinero.js/currencies": "^2.0.0-alpha.14",
    
    "lucide-react": "^0.294.0",
    
    "clsx": "^2.0.1",
    "lodash-es": "^4.17.21",
    
    "framer-motion": "^10.16.16",
    
    "fuse.js": "^7.0.0",
    
    "react-bootstrap": "^2.9.2",
    "bootstrap": "^5.3.2"
  },
  "devDependencies": {
    "@types/react": "^18.2.45",
    "@types/react-dom": "^18.2.18",
    "@types/lodash-es": "^4.17.12",
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.8",
    "typescript": "^5.3.3",
    "supabase": "^1.142.2",
    "sharp": "^0.33.1",
    "plaiceholder": "^3.0.0"
  },
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "supabase:gen": "supabase gen types typescript --local > src/types/database.types.ts"
  }
}
```

### For Next.js (Recommended for Production)

```json
{
  "name": "supabase-ecommerce-nextjs",
  "version": "1.0.0",
  "dependencies": {
    "next": "^14.0.4",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    
    "@supabase/supabase-js": "^2.39.0",
    "@supabase/auth-helpers-nextjs": "^0.8.7",
    "@supabase/auth-ui-react": "^0.4.6",
    "@supabase/auth-ui-shared": "^0.1.8",
    
    "@tanstack/react-query": "^5.14.2",
    
    "zustand": "^4.4.7",
    
    "react-hook-form": "^7.49.2",
    "zod": "^3.22.4",
    "@hookform/resolvers": "^3.3.3",
    
    "@stripe/stripe-js": "^2.4.0",
    "@stripe/react-stripe-js": "^2.4.0",
    
    "react-dropzone": "^14.2.3",
    "react-image-crop": "^11.0.5",
    "react-lazy-load-image-component": "^1.6.0",
    "react-image-gallery": "^1.3.0",
    
    "sonner": "^1.3.1",
    
    "date-fns": "^3.0.6",
    
    "dinero.js": "^2.0.0-alpha.14",
    "@dinero.js/currencies": "^2.0.0-alpha.14",
    
    "lucide-react": "^0.294.0",
    
    "clsx": "^2.0.1",
    "lodash-es": "^4.17.21",
    
    "framer-motion": "^10.16.16",
    
    "fuse.js": "^7.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.6",
    "@types/react": "^18.2.45",
    "@types/react-dom": "^18.2.18",
    "@types/lodash-es": "^4.17.12",
    "typescript": "^5.3.3",
    "supabase": "^1.142.2",
    "sharp": "^0.33.1",
    "plaiceholder": "^3.0.0",
    "eslint": "^8.56.0",
    "eslint-config-next": "^14.0.4"
  },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "supabase:gen": "supabase gen types typescript --local > types/database.types.ts"
  }
}
```

---

## 🏗️ Project Structure with These Libraries

### Vite + React Structure

```
src/
├── lib/
│   ├── supabase.js              # Supabase client
│   ├── stripe.js                # Stripe client
│   └── queryClient.js           # React Query config
│
├── hooks/
│   ├── useProducts.js           # React Query hooks
│   ├── useCart.js
│   ├── useOrders.js
│   ├── useAuth.js               # Auth helpers
│   └── useImageUpload.js        # Image upload logic
│
├── stores/
│   ├── useUIStore.js            # Zustand for UI state
│   ├── useCartStore.js          # Local cart state
│   └── useFilterStore.js        # Filter preferences
│
├── components/
│   ├── features/
│   │   ├── products/
│   │   │   ├── ProductGrid.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   └── ProductGallery.jsx    # react-image-gallery
│   │   ├── cart/
│   │   │   ├── ShoppingCart.jsx
│   │   │   └── CartItem.jsx
│   │   ├── checkout/
│   │   │   ├── CheckoutForm.jsx
│   │   │   ├── PaymentForm.jsx       # Stripe Elements
│   │   │   └── OrderSummary.jsx
│   │   └── admin/
│   │       └── ProductImageUpload.jsx # react-dropzone
│   ├── molecules/
│   │   ├── PriceDisplay.jsx          # dinero.js formatting
│   │   ├── ProductImage.jsx          # lazy loading
│   │   └── CurrencySelector.jsx
│   └── atoms/
│       └── Icon.jsx                   # lucide-react wrapper
│
├── services/
│   ├── productService.js        # Supabase queries
│   ├── orderService.js
│   ├── paymentService.js        # Stripe integration
│   └── imageService.js          # Image optimization
│
├── models/
│   ├── productModel.js          # Data transformers
│   ├── priceModel.js            # dinero.js models
│   └── orderModel.js
│
├── schemas/
│   └── validationSchemas.js     # Zod schemas
│
├── utils/
│   ├── currency.js              # Intl.NumberFormat helpers
│   ├── formatDate.js            # date-fns helpers
│   └── imageOptimization.js     # Image utils
│
└── types/
    └── database.types.ts        # Generated from Supabase
```

### Next.js Structure (Recommended)

```
app/                             # Next.js App Router
├── layout.tsx                   # Root layout with providers
├── page.tsx                     # Home page
├── products/
│   ├── page.tsx                 # Product list (SSR)
│   └── [id]/
│       ├── page.tsx             # Product detail (SSR)
│       └── opengraph-image.tsx  # Dynamic OG images
├── cart/
│   └── page.tsx                 # Cart page
├── checkout/
│   └── page.tsx                 # Checkout (protected)
├── orders/
│   ├── page.tsx                 # Order history
│   └── [id]/
│       └── page.tsx             # Order details
├── api/
│   ├── webhooks/
│   │   └── stripe/
│   │       └── route.ts         # Stripe webhook handler
│   └── revalidate/
│       └── route.ts             # On-demand revalidation
├── sitemap.ts                   # Auto-generated sitemap
└── robots.ts                    # SEO robots.txt

components/
├── features/                    # Same as Vite structure
├── molecules/
└── atoms/

lib/
├── supabase/
│   ├── client.ts               # Client-side Supabase
│   ├── server.ts               # Server-side Supabase
│   └── middleware.ts           # Auth middleware
├── stripe.ts
└── queryClient.ts

hooks/                          # Client-side hooks
stores/                         # Zustand stores
services/                       # API abstractions
models/                         # Data transformers
schemas/                        # Zod validation
utils/                          # Helpers
types/                          # TypeScript types
```

---

## 🚀 Quick Start Integration Example

```javascript
// App.jsx - Complete setup
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionContextProvider } from '@supabase/auth-helpers-react';
import { Toaster } from 'sonner';
import { supabase } from './lib/supabase';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

function App() {
  return (
    <SessionContextProvider supabaseClient={supabase}>
      <QueryClientProvider client={queryClient}>
        <Router>
          <Routes>
            <Route path="/" element={<ProductListPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
          </Routes>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </SessionContextProvider>
  );
}
```

---

## 💡 Pro Tips

1. **React Query + Supabase Realtime:**
```javascript
useEffect(() => {
  const channel = supabase
    .channel('product-updates')
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'products' },
      () => {
        queryClient.invalidateQueries({ queryKey: ['products'] });
      }
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}, []);
```

2. **Optimistic Cart Updates:**
```javascript
const addToCart = useMutation({
  mutationFn: addCartItem,
  onMutate: async (newItem) => {
    await queryClient.cancelQueries({ queryKey: ['cart'] });
    const previousCart = queryClient.getQueryData(['cart']);
    
    queryClient.setQueryData(['cart'], old => [...old, newItem]);
    
    return { previousCart };
  },
  onError: (err, newItem, context) => {
    queryClient.setQueryData(['cart'], context.previousCart);
  },
});
```

3. **Type-Safe Supabase Queries:**
Always generate and use TypeScript types for full type safety!

---

## 🎓 Final Recommendations & Decision Guide

### For MVP (Get Started Fast)

**Minimal but powerful stack:**

```bash
npm install @supabase/supabase-js @tanstack/react-query zustand
npm install react-hook-form zod @hookform/resolvers
npm install @stripe/stripe-js lucide-react sonner date-fns
```

**Why this works:**
- ✅ Type-safe data fetching (React Query)
- ✅ Simple state management (Zustand)
- ✅ Fast forms with validation
- ✅ Payment ready (Stripe)
- ✅ Beautiful UI (Lucide icons + Sonner toasts)

**Skip initially:**
- Image optimization (use basic `<img>`)
- Complex animations
- Advanced currency libs (use `Intl.NumberFormat`)

---

### For Production (Scale Properly)

**Add these when growing:**

```bash
# Better image handling
npm install react-lazy-load-image-component plaiceholder sharp

# Precise currency calculations
npm install dinero.js @dinero.js/currencies

# Smooth animations
npm install framer-motion

# Rich product galleries
npm install react-image-gallery
```

**And most importantly - migrate to Next.js for SEO:**

```bash
npx create-next-app@latest
npm install @supabase/auth-helpers-nextjs
```

---

### Technology Decisions

#### When to use Vite vs Next.js?

| Use Vite if... | Use Next.js if... |
|----------------|-------------------|
| MVP / Prototype | Production e-commerce |
| Internal tools | Public-facing store |
| SPA is acceptable | SEO is critical |
| Simple routing | Complex data fetching |
| Team knows Vite | Team knows React |

**Verdict:** Start with Vite for speed, migrate to Next.js before launch.

---

#### Currency: dinero.js vs Intl.NumberFormat?

| Use dinero.js if... | Use Intl.NumberFormat if... |
|---------------------|----------------------------|
| Complex calculations | Simple display |
| Multiple currencies | Single currency |
| Need precision | Bundle size matters |
| Building checkout | Building MVP |

**Verdict:** Use `Intl.NumberFormat` for MVP, add dinero.js when handling calculations.

---

#### Icons: Lucide vs React Icons?

| Use Lucide if... | Use React Icons if... |
|------------------|----------------------|
| Want consistency | Need specific icon sets |
| Care about bundle size | Using Material/FA already |
| Modern aesthetic | Legacy project |

**Verdict:** Lucide for new projects, React Icons if you need specific icon families.

---

## 📈 Scalability Roadmap

### Phase 1: MVP (Week 1-2)
- ✅ Supabase setup
- ✅ Basic product listing (SSR not required)
- ✅ Simple cart (local storage)
- ✅ Stripe test checkout

**Stack:** Vite + React + Supabase + Zustand + React Query

---

### Phase 2: Beta (Week 3-4)
- ✅ User authentication
- ✅ Order history
- ✅ Image uploads
- ✅ Email notifications

**Add:** Auth UI + react-dropzone + Edge Functions

---

### Phase 3: Launch (Month 2)
- ✅ **Migrate to Next.js** for SEO
- ✅ Implement SSR product pages
- ✅ Add structured data
- ✅ Optimize images

**Stack:** Next.js + Supabase + All optimizations

---

### Phase 4: Growth (Month 3+)
- ✅ Analytics integration
- ✅ A/B testing
- ✅ Advanced filtering
- ✅ Recommendations engine

**Add:** Segment, Optimizely, Algolia

---

## 🎯 The Perfect Stack (Our Recommendation)

```typescript
// For serious e-commerce in 2024
{
  "framework": "Next.js 14 (App Router)",
  "database": "Supabase (Postgres + Auth + Storage)",
  "state": "Zustand + React Query",
  "forms": "React Hook Form + Zod",
  "payments": "Stripe",
  "icons": "Lucide React",
  "images": "next/image + plaiceholder",
  "currency": "dinero.js",
  "animations": "Framer Motion",
  "ui": "Tailwind CSS + shadcn/ui",
  "deployment": "Vercel"
}
```

**This gives you:**
- ⚡ Excellent performance (Next.js SSR + ISR)
- 🔍 Perfect SEO (Server components)
- 💳 Production payments (Stripe)
- 🎨 Beautiful UI (Modern stack)
- 📱 Responsive (Tailwind)
- 🔐 Secure auth (Supabase)
- 📊 Type-safe (TypeScript everywhere)

---

## 💡 Pro Tips

1. **Start small, scale smart**
   - Don't install everything at once
   - Add libraries when you need them

2. **Prioritize SEO from day one**
   - Even if starting with Vite, plan Next.js migration
   - SSR is non-negotiable for e-commerce

3. **Type safety everywhere**
   - Generate Supabase types: `supabase gen types`
   - Use Zod for runtime validation
   - TypeScript for compile-time safety

4. **Handle money correctly**
   - Store prices as integers (cents)
   - Use dinero.js for calculations
   - Never use floating point math

5. **Optimize images aggressively**
   - Lazy load everything
   - Generate blur placeholders
   - Use WebP/AVIF formats
   - Resize on upload

6. **Test payments thoroughly**
   - Use Stripe test mode
   - Test failed payments
   - Test webhooks locally (Stripe CLI)

7. **Monitor performance**
   - Use Lighthouse
   - Track Core Web Vitals
   - Monitor Supabase query performance

---

## 📚 Learning Resources

- **Next.js:** https://nextjs.org/learn
- **Supabase:** https://supabase.com/docs
- **React Query:** https://tanstack.com/query/latest/docs/react/overview
- **Zustand:** https://docs.pmnd.rs/zustand/getting-started/introduction
- **Stripe:** https://stripe.com/docs/development
- **dinero.js:** https://v2.dinerojs.com/docs

---

## ✅ Pre-Launch Checklist

### SEO & Performance
- [ ] Sitemap generated
- [ ] robots.txt configured
- [ ] Meta tags on all pages
- [ ] Open Graph images
- [ ] Structured data (JSON-LD)
- [ ] Core Web Vitals passing
- [ ] Images optimized
- [ ] Lazy loading implemented

### Functionality
- [ ] Cart persistence works
- [ ] Checkout flow tested
- [ ] Payment webhooks working
- [ ] Email notifications sending
- [ ] Order confirmation working
- [ ] Search functioning
- [ ] Filters working

### Security
- [ ] Auth flow tested
- [ ] RLS policies configured
- [ ] API keys in environment
- [ ] CORS configured
- [ ] Rate limiting enabled

### Mobile
- [ ] Responsive on all devices
- [ ] Touch targets sized correctly
- [ ] Forms work on mobile
- [ ] Images load properly

---

**Ready to build? Start with the minimal stack, validate your idea, then scale with the full stack!** 🚀

This stack gives you:
- ⚡ Fast development
- 🎯 Production-ready
- 💰 Cost-effective
- 📈 Scalable
- 🔐 Secure

---

## 📚 Resources

- **Supabase Docs**: https://supabase.com/docs
- **React Query Docs**: https://tanstack.com/query/latest
- **Stripe Docs**: https://stripe.com/docs/stripe-js/react
- **Supabase Examples**: https://github.com/supabase/supabase/tree/master/examples

---

This stack gives you:
✅ Real-time updates (Supabase)
✅ Optimistic UI (React Query)
✅ Type safety (TypeScript + generated types)
✅ Fast development (pre-built auth UI, form helpers)
✅ Production-ready (Stripe, proper error handling)
✅ Great DX (DevTools, hot reload, local development)