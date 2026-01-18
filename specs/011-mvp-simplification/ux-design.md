# Nura Store - UX/UI Specification (Simplified MVP)

## 🎨 Design Vision

**Aesthetic**: Natural Wellness - Calm, organic, health-focused  
**Inspiration**: Premium supplement brands  
**Key Feeling**: Trustworthy, premium, effortless

## 📸 Visual Mockups

### Home Page
![Home Page Mockup](./mocks/home_page_mvp_1768680163734.png)

### Products Catalog
![Products Catalog Mockup](./mocks/products_page_mvp_1768680188451.png)

### Product Detail
![Product Detail Mockup](./mocks/product_detail_mvp_1768680210898.png)

### Cart Panel
![Cart Panel Mockup](./mocks/cart_panel_mvp_1768680228369.png)

### Bundles Page
![Bundles Page Mockup](./mocks/bundles_page_mvp_1768680271405.png)

---

## 📐 Site Structure & Navigation

### Primary Navigation

```
┌─────────────────────────────────────────────────────┐
│  [Logo: Nura]    [Productos] [Bundles]    [🛒 (3)] │
└─────────────────────────────────────────────────────┘
```

**Desktop Header** (Sticky, glassmorphism):
- **Left**: Logo "Nura" (clickable → Home)
- **Center**: Navigation links
  - "Productos" → `/products`
  - "Bundles" → `/bundles`
- **Right**: Cart icon with badge (item count)
  - Click → Opens cart side panel

---

## 🏠 Page 1: Home (MVP Simplified)

**Differences from Standard Spec**:
- **No Search Bar**: Removed from Hero.
- **Hero CTA**: "Ver Catálogo" leads to `/products`.

**Layout**:
1. **Hero**: Large centered headline "Potencia tu bienestar", value prop, and primary CTA.
2. **Category Pills**: "Sueño", "Rendimiento", etc.
3. **Featured Products**: Simple grid of top 3 items.

---

## 🛍️ Page 2: Products Catalog (MVP Simplified)

**Differences from Standard Spec**:
- **No Sidebar**: Removed completely.
- **Top Filter Bar**: Horizontal scrollable pills for categories.
- **No Search**: Removed from header.

**Layout**:
1. **Sticky Header**: With category filters.
2. **Grid**: Clean product cards.

---

## 📄 Page 4: Product Detail (MVP Simplified)

**Differences from Standard Spec**:
- **No Related Products**: Removed bottom section to focus on conversion.

**Layout**:
1. **Gallery**: Large image.
2. **Info**: Title, Price, Quantity, Add to Cart.
3. **Tabs**: Beneficios, Ingredientes.

---

## 🛒 Cart Side Panel

**Features**:
- Slides in from right.
- Editable quantities.
- **Checkout**: "Finalizar en WhatsApp" button.

