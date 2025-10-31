# Design Guidelines: Crypto AI Trading Platform

## Design Approach
**Selected Approach:** Design System (Utility-Focused)  
**Primary Reference:** Material Design with influences from trading platforms like Binance, Coinbase Pro, and TradingView  
**Justification:** This is a data-intensive financial application where clarity, efficiency, and real-time information processing are paramount. Users need to make quick decisions based on accurate data visualization.

## Core Design Principles
1. **Data Clarity First:** Information hierarchy optimized for rapid comprehension
2. **Real-time Responsiveness:** Visual feedback for live data updates
3. **Professional Authority:** Establish trust through polished, systematic design
4. **Cognitive Efficiency:** Minimize mental overhead for complex operations

## Typography System

**Font Stack:**
- Primary: 'Inter' (500, 600, 700) - UI elements, data displays
- Monospace: 'Roboto Mono' (400, 500) - Prices, numerical data, timestamps

**Hierarchy:**
- Page Titles: text-2xl font-semibold (24px)
- Section Headers: text-xl font-semibold (20px)
- Card Titles: text-lg font-medium (18px)
- Body Text: text-base font-normal (16px)
- Data Labels: text-sm font-medium (14px)
- Numerical Data: text-base font-mono (16px)
- Timestamps: text-xs font-mono (12px)

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16  
**Common Patterns:**
- Component padding: p-4, p-6, p-8
- Section margins: mb-8, mb-12
- Card spacing: gap-4, gap-6
- Dense data tables: p-2, gap-2

**Container Strategy:**
- Dashboard: Full-width layout with max-w-screen-2xl
- Content areas: max-w-7xl mx-auto
- Forms/Modals: max-w-2xl
- Sidebar (if present): Fixed w-64 or w-72

## Component Library

### Navigation
**Top Navigation Bar:**
- Sticky header (h-16) with platform logo, user balance summary, notifications
- Primary actions: Account menu, settings icon
- Real-time connection status indicator (WebSocket)

**Sidebar Navigation (Desktop):**
- Fixed left sidebar w-64
- Main sections: Dashboard, Markets, AI Analysis, Orders, Keys, Settings
- Active state with left border accent (border-l-4)
- Icons from Heroicons (outline style)

### Dashboard Components

**Market Overview Cards:**
- Grid layout (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- Card structure: rounded-lg border with p-6
- Elements: Coin icon, symbol, current price (text-2xl font-mono), 24h change (with conditional styling)
- Sparkline chart for price trend (lightweight SVG)

**Chart Container:**
- Full-width card with h-96 or h-[32rem]
- TradingView-style candlestick display
- Timeframe selector tabs (1h, 4h, 1d, 1w)
- Minimal chrome, maximum data visibility

**AI Analysis Display:**
- Two-column layout (lg:grid-cols-2)
- Analysis cards with rounded-xl border p-6
- Signal indicators: Badge components for buy/sell/hold
- Confidence meter: Progress bar component
- Reasoning text: text-sm with structured bullets

### Forms & Inputs

**Authentication Forms:**
- Centered layout max-w-md
- Input fields: h-12 with rounded-lg border
- Labels: text-sm font-medium mb-2
- Error states: Red border + text-sm text-red-600 below input
- Submit button: Full-width h-12 rounded-lg font-medium

**Trading Order Form:**
- Compact layout with clear sections
- Numerical inputs with step controls
- Sliders for amount/percentage selection
- Take profit/Stop loss inputs in grid (grid-cols-2 gap-4)
- Order preview panel showing calculations
- Confirm button with loading state

**Exchange Key Management:**
- List view with cards (space-y-4)
- Each card: Exchange logo, masked key display, status badge, delete button
- Add key: Modal form with security notice

### Data Display

**Orders Table:**
- Responsive table with alternating row backgrounds
- Sticky header
- Columns: Symbol, Side (buy/sell badge), Amount, Price, Status, Actions
- Status badges: Pill-shaped with appropriate indicators
- Filter chips above table
- Empty state with illustration placeholder

**Real-time Price Ticker:**
- Horizontal scrolling marquee (optional)
- Or fixed grid showing top 10 coins
- Update animation: Subtle flash on price change
- Price direction arrows

### Interactive Elements

**Buttons:**
- Primary: h-10 px-6 rounded-lg font-medium (CTA actions)
- Secondary: h-10 px-6 rounded-lg border (Cancel, view details)
- Icon buttons: h-10 w-10 rounded-lg (Actions in tables)
- Danger: For destructive actions (delete keys, cancel orders)

**Badges & Pills:**
- Status indicators: px-3 py-1 rounded-full text-xs font-medium
- Buy/Sell signals: px-2 py-1 rounded text-xs font-semibold
- Exchange tags: Inline with exchange logo

**Loading States:**
- Skeleton screens for data tables and charts
- Spinner for button actions
- Shimmer effect for loading cards

### Modals & Overlays

**Modal Structure:**
- Backdrop with backdrop-blur-sm
- Content: max-w-2xl rounded-xl with p-6
- Header with title and close button
- Body with scrollable content
- Footer with action buttons (right-aligned)

**Notifications:**
- Toast notifications: Fixed top-right
- Success/Error/Warning variants
- Auto-dismiss after 5 seconds
- WebSocket connection alerts (persistent until resolved)

## Images

**Hero Section (Marketing/Landing Only):**
- Large hero image showing abstract financial charts, AI neural network visualization, or cryptocurrency trading desk
- Height: h-[500px] to h-[600px]
- Overlay gradient for text readability
- CTA buttons with backdrop-blur background

**Dashboard (No Hero):**
- No decorative hero images in the trading dashboard
- Focus on data visualization and functional components

**Iconography:**
- Cryptocurrency logos: Small circular icons (h-8 w-8 to h-12 w-12)
- Exchange logos: Rectangular badges in key management
- Feature icons: Heroicons outline style throughout

**Empty States:**
- Simple illustration placeholder for empty order lists, no keys added
- Centered with text-sm explanatory text and primary action button

## Animations

**Minimal & Purposeful:**
- Price changes: Quick flash animation (duration-200)
- Loading skeletons: Subtle pulse animation
- Modal entry/exit: Fade + scale transform (duration-200)
- No decorative scroll animations
- WebSocket reconnection: Spinning indicator only

## Accessibility

**Standards:**
- WCAG AA contrast ratios for all text
- Focus states: ring-2 ring-offset-2 on all interactive elements
- Keyboard navigation support throughout
- ARIA labels for icon-only buttons
- Screen reader announcements for price updates (use aria-live regions sparingly)

## Responsive Behavior

**Breakpoints:**
- Mobile (<768px): Single column, stacked layout, hamburger menu
- Tablet (768px-1024px): Two-column grids, persistent sidebar option
- Desktop (>1024px): Full multi-column dashboards, fixed sidebar

**Mobile Priorities:**
- Bottom navigation bar replacing sidebar
- Swipeable tabs for chart timeframes
- Simplified order form with progressive disclosure
- Compact table view (card-based on mobile)

This design creates a professional, trustworthy trading platform that prioritizes data clarity and operational efficiency while maintaining visual polish.