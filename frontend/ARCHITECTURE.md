# ShegerTrade - Architecture & Implementation Guide

## 🏗️ System Overview

ShegerTrade is a **multi-tenant SaaS marketplace platform** built for Ethiopian businesses. It enables **agents** (tenants) to create and manage their own branded marketplaces where **suppliers** can list products and **customers** can make purchases.

## 🎯 Core Concepts

### Multi-Tenancy Model
- **Agent (Tenant)**: Each agent gets a unique subpath (e.g., `/sheger-mart`) or can use a custom domain
- **Data Isolation**: All data is scoped to the agent level
- **Branding**: Each agent can customize their storefront appearance

### User Roles

#### 1. **Agents (Marketplace Owners)**
- Register via `/register-agent`
- Access admin dashboard at `/agent-dashboard`
- Manage suppliers, approve registrations
- View analytics and earnings
- Customize storefront branding
- URL format: `shegertrade.com/[agent-name]`

#### 2. **Suppliers**
- Register under specific agent: `/:agentId/register-supplier`
- Upload and manage products
- Track orders and inventory
- Communicate with customers
- View earnings and analytics

#### 3. **Customers**
- Register under specific agent marketplace
- Browse products from all suppliers
- Place orders and track purchases
- Leave reviews and ratings
- Manage profile and order history

#### 4. **Super Admin** (Platform Owner)
- Access via `/admin`
- Manage all agents
- Platform-wide analytics
- Billing and subscriptions
- System configuration

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/              # Shadcn components (Button, Card, Input, etc.)
│   ├── Navbar.tsx       # Main navigation
│   └── Footer.tsx       # Global footer
├── pages/
│   ├── Index.tsx              # Landing page
│   ├── RegisterAgent.tsx      # Agent registration
│   ├── AgentDashboard.tsx     # Agent admin panel
│   ├── Storefront.tsx         # Public marketplace view
│   ├── SupplierRegister.tsx   # Supplier registration
│   └── NotFound.tsx           # 404 page
├── lib/
│   └── utils.ts         # Utility functions
├── hooks/               # Custom React hooks
└── index.css           # Design system tokens
```

## 🎨 Design System

### Color Palette
- **Primary**: Deep Teal (`hsl(184 91% 29%)`) - Trust & professionalism
- **Ethiopian Accents**:
  - Green: `hsl(142 100% 30%)`
  - Yellow: `hsl(48 100% 50%)`
  - Red: `hsl(4 86% 52%)`

### Key Design Tokens (from `index.css`)
```css
--primary: 184 91% 29%;
--ethiopian-green: 142 100% 30%;
--ethiopian-yellow: 48 100% 50%;
--ethiopian-red: 4 86% 52%;
--gradient-hero: linear-gradient(135deg, hsl(184 91% 29%), hsl(142 100% 30%));
```

### Button Variants
- `default`: Primary teal with shadow
- `hero`: Gradient background with glow effect
- `accent`: Ethiopian green accent
- `outline`: Transparent with border
- `ghost`: Minimal hover effect

### Animations
- `fade-in`: Smooth opacity + translateY
- `fade-in-up`: Entrance animation
- `scale-in`: Zoom entrance
- `glow-pulse`: Pulsing glow effect

## 🔗 Routing Strategy

### URL Structure

```
shegertrade.com/
├── /                          → Landing page
├── /register-agent            → Agent signup
├── /agent-dashboard           → Agent admin (protected)
├── /admin                     → Super admin (future)
│
├── /:agentId                  → Agent's public storefront
│   ├── /register-supplier     → Supplier signup for this agent
│   ├── /register-customer     → Customer signup (future)
│   ├── /products/:id          → Product detail (future)
│   └── /checkout              → Checkout flow (future)
│
└── /supplier-dashboard        → Supplier admin (future)
```

### Multi-Tenant Routing Implementation

**Current**: URL-based routing with React Router
```typescript
// In App.tsx
<Route path="/:agentId" element={<Storefront />} />
<Route path="/:agentId/register-supplier" element={<SupplierRegister />} />
```

**Production Options**:

1. **Subdomain Routing** (Recommended)
   - Each agent gets: `agent-name.shegertrade.com`
   - Requires DNS wildcard: `*.shegertrade.com`
   - Better branding, cleaner URLs

2. **Custom Domain Support**
   - Premium feature for agents
   - Example: `www.shegermart.com` → Agent's marketplace
   - Requires domain verification and SSL

3. **Hybrid Approach**
   - Default: `/agent-name`
   - Optional: `agent-name.shegertrade.com`
   - Premium: Custom domain

## 🔐 Security & Data Isolation

### Backend Integration (FastAPI)

**Database Schema Pattern**:
```python
# All tables include tenant_id for isolation
class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=False)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))
    name = Column(String)
    # ... other fields
    
    # CRITICAL: Add index on agent_id for query performance
    __table_args__ = (Index('idx_agent_products', 'agent_id'),)
```

**Row-Level Security (RLS)**:
- All queries must filter by `agent_id`
- Middleware extracts tenant from URL/subdomain
- Database policies enforce tenant isolation

**Authentication Flow**:
```
1. User logs in → Backend returns JWT
2. JWT includes: user_id, role, agent_id
3. Frontend stores token in localStorage
4. All API calls include: Authorization header + agent_id
5. Backend validates tenant access
```

### API Endpoint Examples

```python
# Agent endpoints
POST   /api/agents/register          # Agent signup
GET    /api/agents/{agent_id}/stats  # Dashboard data

# Supplier endpoints (scoped to agent)
POST   /api/agents/{agent_id}/suppliers/register
GET    /api/agents/{agent_id}/suppliers
PUT    /api/agents/{agent_id}/suppliers/{id}

# Product endpoints (scoped to agent)
GET    /api/agents/{agent_id}/products
POST   /api/agents/{agent_id}/suppliers/{supplier_id}/products
GET    /api/agents/{agent_id}/products/{product_id}

# Order endpoints
POST   /api/agents/{agent_id}/orders
GET    /api/agents/{agent_id}/orders/{order_id}
```

## 🔌 Frontend-Backend Integration

### API Client Setup

```typescript
// src/lib/api.ts
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle tenant context
export const getAgentAPI = (agentId: string) => ({
  getProducts: () => api.get(`/agents/${agentId}/products`),
  registerSupplier: (data) => api.post(`/agents/${agentId}/suppliers/register`, data),
  // ... other methods
});
```

### State Management

**Recommended**: React Query (already installed)

```typescript
// src/hooks/useProducts.ts
import { useQuery } from '@tanstack/react-query';
import { getAgentAPI } from '@/lib/api';

export const useProducts = (agentId: string) => {
  return useQuery({
    queryKey: ['products', agentId],
    queryFn: () => getAgentAPI(agentId).getProducts(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
```

## 📦 Component Guidelines

### Creating New Components

1. **Use the Design System**
   ```tsx
   // ❌ Bad
   <button className="bg-blue-500 text-white px-4 py-2">Click</button>
   
   // ✅ Good
   <Button variant="hero" size="lg">Click</Button>
   ```

2. **Semantic HTML**
   ```tsx
   <main className="container mx-auto">
     <section className="py-12">
       <h1 className="text-4xl font-bold">Title</h1>
       <article>...</article>
     </section>
   </main>
   ```

3. **Responsive Design**
   ```tsx
   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
   ```

4. **Accessibility**
   ```tsx
   <Button aria-label="Close menu" disabled={loading}>
   ```

### Folder Organization

```
components/
├── ui/                 # Base Shadcn components (don't modify heavily)
├── layout/            # Layout components (Header, Sidebar, etc.)
├── features/          # Feature-specific components
│   ├── products/
│   ├── suppliers/
│   └── orders/
└── shared/            # Shared business components
```

## 🚀 Deployment Guide

### Environment Variables

```env
# .env.production
VITE_API_URL=https://api.shegertrade.com
VITE_AGENT_DOMAIN=shegertrade.com
VITE_ENABLE_SUBDOMAIN_ROUTING=true
```

### Build & Deploy

```bash
# Build for production
npm run build

# Preview production build locally
npm run preview

# Deploy to Lovable (easiest)
# Click "Publish" in Lovable interface

# Or deploy to Vercel/Netlify
# - Connect GitHub repo
# - Set environment variables
# - Deploy
```

### Custom Domain Setup

1. **Add Domain in Lovable**:
   - Settings → Domains → Connect Domain
   - Add DNS records as instructed

2. **Configure Backend CORS**:
   ```python
   # FastAPI
   app.add_middleware(
       CORSMiddleware,
       allow_origins=[
           "https://shegertrade.com",
           "https://*.shegertrade.com",  # For subdomains
       ],
       allow_credentials=True,
   )
   ```

## 🎨 Customization & White-Label

### Agent Branding

Allow agents to customize:
- Logo (upload to storage)
- Primary color
- Hero image
- Custom text

```typescript
// Agent settings interface
interface AgentBranding {
  logoUrl: string;
  primaryColor: string;
  heroImageUrl: string;
  companyName: string;
  tagline: string;
}
```

### Dynamic Theme Application

```tsx
// In Storefront.tsx
const { data: agentBranding } = useQuery(['branding', agentId]);

useEffect(() => {
  if (agentBranding?.primaryColor) {
    document.documentElement.style.setProperty(
      '--primary',
      agentBranding.primaryColor
    );
  }
}, [agentBranding]);
```

## 📱 Mobile Optimization

Already implemented:
- Mobile-first responsive grid
- Touch-friendly buttons (min 44px height)
- Hamburger menu for mobile nav
- Optimized images with lazy loading

Future enhancements:
- Progressive Web App (PWA) support
- Offline mode
- Push notifications
- App store distribution (Capacitor)

## 🔄 Future Enhancements

### Phase 2
- [ ] Customer registration & auth
- [ ] Shopping cart & checkout
- [ ] Payment integration (Stripe, local gateways)
- [ ] Order tracking & notifications
- [ ] Supplier dashboard

### Phase 3
- [ ] Advanced analytics
- [ ] Multi-language support (Amharic, Oromo, etc.)
- [ ] Chat/messaging system
- [ ] Review & rating system
- [ ] Inventory management

### Phase 4
- [ ] Mobile apps (iOS/Android)
- [ ] AI-powered recommendations
- [ ] Subscription management
- [ ] White-label resale program

## 🛠️ Development Tips

### Running Locally

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Open http://localhost:8080
```

### Testing Multi-Tenant Routes

Simulate different agents:
- `/sheger-mart` → Sheger Mart marketplace
- `/addis-shop` → Addis Shop marketplace
- `/bole-bazaar` → Bole Bazaar marketplace

### Common Issues

1. **Routes not working**: Check `App.tsx` route order (specific before dynamic)
2. **Design tokens not applying**: Verify `index.css` imports in `main.tsx`
3. **Build errors**: Run `npm run build` to catch TypeScript errors

## 📚 Additional Resources

- [Lovable Documentation](https://docs.lovable.dev/)
- [Shadcn UI](https://ui.shadcn.com/)
- [React Router](https://reactrouter.com/)
- [TailwindCSS](https://tailwindcss.com/)
- [React Query](https://tanstack.com/query/)

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/supplier-messaging`
2. Make changes following design system
3. Test responsive design (mobile, tablet, desktop)
4. Submit pull request with description

---

**Questions?** Contact the ShegerTrade team or check the documentation.
