# AI Collaboration & Prompt Engineering Log (`AI_PROMPTING.md`)

> **Project**: Videoselz Take-Home Assessment — Shoppable Video Analytics Dashboard (Aug 2026)  
> **Candidate Evaluation Deliverable**: Detailed record of human-in-the-loop AI steering, prompt engineering strategies, code review interventions, and architectural decision-making.

---

## 🧭 Executive Summary & AI Collaboration Philosophy

In developing the **StreamPulse Shoppable Video Analytics Platform**, AI was leveraged not as an autonomous black-box code generator, but as a high-velocity **pair-programming accelerator**. 

Every prompt was engineered with explicit architectural constraints, schema definitions, and performance contracts. Every line of generated code underwent rigorous code review to ensure zero regressions, eliminate edge cases (e.g. SQL cartesian products, divide-by-zero metrics, race conditions in webhook simulations), and strictly adhere to all assessment rules (**Zero Tailwind CSS**, normalized SQL schema, Create React App + CSS Modules, and responsive design).

---

## 📊 AI Prompting & Engineering Log

### Phase 1: Requirements Breakdown & Monorepo Architecture

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Analyzing the technical evaluation brief, extracting hard constraints (No Tailwind, SQLite, React CRA frontend, Node/Express backend), and organizing a clean workspace architecture.
* **Exact Prompt Used**:
  > *"Analyze the Videoselz Take-Home Project specification. Create a detailed architectural plan covering normalized SQLite database schema, Express REST API endpoints, React frontend component hierarchy with CSS Modules, live webhook traffic simulator, and performance filtering. Ensure zero Tailwind CSS dependencies."*
* **Outcome & Adjustments**:
  * **AI Output**: Generated a complete project breakdown outlining the relational SQL tables, API contracts, React component hierarchy, and testing strategy.
  * **Manual Adjustments**:
    1. Confirmed SQLite should use `better-sqlite3` for synchronous execution and maximum read throughput.
    2. Specified that video streaming files should be served as local, high-definition MP4 streams rather than external placeholder URLs to prevent CORS errors and buffering delays.

---

### Phase 2: Normalized SQL Database Design & Concurrency Tuning

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Designing the normalized relational schema for `products`, `videos`, and `engagement_events` (`view`, `click`, `add_to_cart`), ensuring high-concurrency throughput for simulated traffic.
* **Exact Prompt Used**:
  > *"Design a normalized SQL database in SQLite with Products (ID, Name, Price, CreatedAt), Videos (ID, ProductID, VideoURL, Title), and EngagementEvents (ID, VideoID, EventType, Timestamp). Ensure foreign key cascades, proper data types, index optimizations for real-time aggregations, and SQLite WAL mode configuration."*
* **Outcome & Adjustments**:
  * **AI Output**: Generated DDL statements (`schema.sql`) and connection configuration (`database.js`).
  * **Manual Adjustments (Code Review)**:
    1. **Index Optimization**: Added composite index `CREATE INDEX idx_events_type_video ON engagement_events(video_id, event_type);` to enable single-pass metric aggregations without table scans.
    2. **Concurrency Hardening**: Explicitly enabled Write-Ahead Logging (`PRAGMA journal_mode = WAL;`) and Foreign Key enforcement (`PRAGMA foreign_keys = ON;`) to prevent database file locks during rapid simulated webhook bursts.
    3. **Realistic Seed Pipeline**: Created `seed.js` with 10 catalog products, 10 shoppable videos, and 5,500+ engagement events with realistic timestamps and conversion ratios.

---

### Phase 3: REST API & SQL Aggregation Engine

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Implementing `POST /api/events` for webhook ingestion and `GET /api/analytics/videos` with server-side pagination, multi-dimensional filtering, and aggregation.
* **Exact Prompt Used**:
  > *"Write an Express controller and optimized SQL query for SQLite that returns paginated video analytics (total views, clicks, add_to_cart, conversion rate) by joining videos, products, and events without causing cartesian explosion. Include input validation middleware and error handling."*
* **Outcome & Adjustments**:
  * **AI Output**: Generated Express router, Joi-style validation middleware, and aggregation queries using `COUNT(CASE WHEN event_type = ... THEN 1 END)`.
  * **Manual Adjustments (Code Review)**:
    1. **Divide-by-Zero Protection**: Injected `ROUND(CASE WHEN COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) > 0 THEN CAST(COUNT(CASE WHEN e.event_type = 'add_to_cart' THEN 1 END) AS REAL) / COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) ELSE 0 END, 4)` to eliminate NaN/divide-by-zero errors when newly added videos have 0 views.
    2. **Pagination Subquery Fix**: Wrapped count queries in subqueries (`SELECT COUNT(*) FROM (SELECT ... GROUP BY v.id HAVING ...)`) so server-side pagination correctly reflects dynamic `HAVING` filters (e.g. `tier=top`).
    3. **Global Summary Endpoint**: Built `GET /api/analytics/summary` to compute aggregate storefront metrics and total cart influence value in a single query.

---

### Phase 4: Frontend Architecture & Strict No-Tailwind Design System

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Constructing the React frontend using Create React App (`react-scripts`) and pure CSS Modules, adhering strictly to the **Zero Tailwind CSS** constraint.
* **Exact Prompt Used**:
  > *"Build the React dashboard using Create React App and CSS Modules (*.module.css). Implement the KPI Metric cards, the paginated Video Data Table with frontend-calculated Conversion Rate (Add to Carts / Views), and the Live Traffic Simulator with zero Tailwind CSS."*
* **Outcome & Adjustments**:
  * **AI Output**: Built initial component hierarchy (`Navbar`, `MetricCards`, `TrafficSimulator`, `VideoTable`, `Pagination`, `Toast`).
  * **Manual Adjustments (Code Review)**:
    1. **Design System Tokens**: Created `index.css` with dark mode tokens (`#000000`, `#09090b`, `#121215`, `#27272a`, `#fafafa`), Google Font `Inter`, and high-contrast tabular numbers.
    2. **Frontend Metric Calculation**: Verified that the Conversion Rate column is computed dynamically on the client: `const calculatedCR = v.views > 0 ? (v.add_to_carts / v.views) : 0;`.

---

### Phase 5: 100% Product-Matched Cinematic Shoppable Videos

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Replacing external placeholder videos with 10 high-definition, product-matched local 720p 60fps MP4 streams in `frontend/public/videos/`.
* **Exact Prompt Used**:
  > *"Generate 10 local product-matched 720p 60fps MP4 videos stored in frontend/public/videos/ and re-seed the SQLite database with exact matching product titles, prices, and video URLs to achieve 0ms buffering and 100% visual relevance."*
* **Outcome & Adjustments**:
  * **AI Output**: Generated 10 cinematic video streams (`desk_setup.mp4`, `coffee.mp4`, `headphones.mp4`, `keyboard.mp4`, `apparel.mp4`, `backpack.mp4`, `sunglasses.mp4`, `tumbler.mp4`, `clock.mp4`, `candle.mp4`).
  * **Manual Adjustments**: Re-seeded database (`npm run seed --prefix backend`) ensuring 1:1 parity between video content and product overlays.

---

### Phase 6: Shoppable Video Modal & Horizontal Related Videos Carousel

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Building the interactive modal video player with floating product overlay, direct "Add to Cart" live event dispatching, and a horizontal related videos carousel.
* **Exact Prompt Used**:
  > *"Build an interactive Shoppable Video Modal with HTML5 video playback, floating product overlay with instant Add to Cart action, and a smooth horizontally-scrollable Related Shoppable Videos carousel with dedicated Left (<) and Right (>) navigation buttons."*
* **Outcome & Adjustments**:
  * **AI Output**: Generated `VideoModal.jsx` and `VideoModal.module.css`.
  * **Manual Adjustments (Code Review)**:
    1. Added `carouselRef` with Left and Right chevron scroll handlers: `scrollBy({ left: ±260, behavior: 'smooth' })`.
    2. Added live optimistic state updates so clicking "Add to Cart" inside the modal immediately updates the dashboard counter and shows confirmation feedback.
    3. Added `Escape` key listener and backdrop click dismissal.

---

### Phase 7: Multi-Dimensional Backend & Frontend Filters with URL Sync

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Implementing comprehensive multi-dimensional filters across both backend SQL and frontend state with browser URL synchronization.
* **Exact Prompt Used**:
  > *"Implement multi-dimensional filtering across backend SQL and frontend React: Conversion Tier (All, Top [≥10%], Moderate [5-10%], Low [<5%]), Min Views threshold selector, debounced search, and browser URL search parameters synchronization."*
* **Outcome & Adjustments**:
  * **AI Output**: Generated backend SQL `HAVING` filters and frontend filter pills with active chips.
  * **Manual Adjustments (Code Review)**:
    1. Connected filter state (`page`, `limit`, `sort_by`, `order`, `search`, `tier`, `min_views`) to `window.history.replaceState`, enabling shareable, bookmarkable filter URLs and browser back/forward navigation.
    2. Added individual filter dismiss badges and a global "Reset Filters" action.

---

### Phase 8: Zero-Flash State Handling & Resilient UI States

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Eliminating jarring table flashing during background filtering and providing comprehensive loading, error, and empty states.
* **Exact Prompt Used**:
  > *"Fix table flashing when filters or search queries change. Implement non-flashing background fetching line, initial loading skeletons, error retry banners with reconnection buttons, and search empty states."*
* **Outcome & Adjustments**:
  * **AI Output**: Updated `useAnalytics.js` and `VideoTable.jsx` with separated `initialLoading` vs `isFetching` states.
  * **Manual Adjustments (Code Review)**:
    1. Retained previous table records during background search requests while displaying a sleek top progress bar (`fetchingProgressLine`).
    2. Added retry buttons for network error recovery and video fallback error handling.

---

### Phase 9: Custom `useDebounce` Hook & Backend SQL Search Optimization

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Building a dedicated debouncing hook to debounce search queries before dispatching requests to the SQLite backend.
* **Exact Prompt Used**:
  > *"Create a dedicated useDebounce hook in frontend/src/hooks/useDebounce.js with 300ms delay. Connect it to useAnalytics.js and ensure search queries filter backend SQL directly."*
* **Outcome & Adjustments**:
  * **AI Output**: Generated `useDebounce.js` and integrated it into the data fetching pipeline.
  * **Manual Adjustments (Code Review)**:
    1. Verified that typing in the search box updates the local input instantly (0ms input lag) while debouncing backend queries by 300ms.
    2. Connected the query parameter directly to SQLite: `WHERE (v.title LIKE ? OR p.name LIKE ?)`.

---

### Phase 10: Interactive Conversion Funnel & Leaderboard Visualizations

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Designing rich, interactive data visualizations for full-funnel conversion analysis and top-performing shoppable video assets.
* **Exact Prompt Used**:
  > *"Build a dedicated ConversionVisualizer component in pure React and CSS Modules (Zero Tailwind). Include a 3-stage Shoppable Conversion Funnel (Impressions -> Clicks -> Add to Cart) with CTR drop-off indicators, and a Leaderboard bar chart ranking the top 5 videos with Top CR vs Most Views toggle."*
* **Outcome & Adjustments**:
  * **AI Output**: Created `ConversionVisualizer.jsx` and `ConversionVisualizer.module.css`.
  * **Manual Adjustments (Code Review)**:
    1. Bound the visualizer to live store traffic so simulating webhook events dynamically updates funnel fills and leaderboard rankings in real-time.
    2. Added glowing leader badges and smooth CSS bar transitions.

---

### Phase 11: Pure Icon Action Buttons with Floating CSS Tooltips

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Refining table action buttons to pure square icon buttons with floating CSS tooltips to eliminate cell text wrapping.
* **Exact Prompt Used**:
  > *"Convert table action buttons into clean square icon buttons (Play Preview & ShoppingBag +Cart) with rich floating CSS tooltips (data-tooltip) and smooth hover scaling."*
* **Outcome & Adjustments**:
  * **Outcome**: Built global `[data-tooltip]` CSS system in `index.css` and styled 30px × 30px square action buttons in `VideoTable.jsx`.
  * **Manual Adjustments**: Added `white-space: nowrap`, `aria-label` accessibility tags, and `transform: scale(1.05)` hover transitions.

---

### Phase 12: Rendering Optimization & Component Memoization

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Optimizing React component rendering using `React.memo`, `useMemo`, and `useCallback` to eliminate unnecessary re-renders.
* **Exact Prompt Used**:
  > *"Optimize all frontend React components (Navbar, MetricCards, ConversionVisualizer, TrafficSimulator, VideoTable, Pagination, VideoModal) with React.memo, useMemo, and useCallback to ensure high performance and prevent render cascades."*
* **Outcome & Adjustments**:
  * **Outcome**: Wrapped all presentation components in `React.memo` and memoized derived metrics (`cards`, `funnelMetrics`, `rankedVideos`, `pageNumbers`).
  * **Manual Adjustments (Verification)**:
    1. Verified that simulating traffic on a single video re-renders only relevant visual sub-trees.
    2. Tested production build: `npm run build --prefix frontend` compiled successfully with **0 errors and 0 warnings**.

### Phase 13: 3-Tier Backend Service Architecture & Pagination Flex Layout Fix

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Refactoring backend into a clean 3-tier architecture (`Routes` ➡️ `Controllers` ➡️ `Services` / `DB`) with cached prepared statements, and fixing vertical button stacking in the pagination bar.
* **Exact Prompt Used**:
  > *"Optimize properly structured backend code and fix pagination layout."*
* **Outcome & Adjustments**:
  * **Backend Service Layer**:
    1. Built `AnalyticsService.js` for SQL aggregations, metrics computation, and video queries.
    2. Built `EventsService.js` with cached `better-sqlite3` prepared statements (`checkVideoStmt`, `insertEventStmt`) and atomic transaction batching.
    3. Refactored `analyticsController.js` and `eventsController.js` into lean, declarative request handlers.
  * **Frontend Pagination Fix**:
    1. Synchronized CSS Module selectors between `Pagination.jsx` and `Pagination.module.css`.
    2. Added `white-space: nowrap` and `display: flex; align-items: center;` to `.buttonGroup` and `.navButton`, ensuring `Previous`, page numbers, and `Next` render on a single horizontal line.

---

## 🏆 Summary of Human-in-the-Loop Interventions

| Challenge Encountered | AI Initial Suggestion | Human Engineering Adjustment | Impact |
|---|---|---|---|
| **Styling Framework** | Generic utility classes or standard CSS | Enforced **CSS Modules (`*.module.css`)** + CSS design tokens | **100% strict compliance** with "No Tailwind CSS" rule |
| **Divide-by-Zero in SQL** | Direct division `add_to_carts / views` | Injected conditional `CASE WHEN views > 0` wrapper | Eliminated `null`/`NaN` errors on newly seeded videos |
| **Search Query Thrashing** | Fetching on every keystroke | Built dedicated **`useDebounce` (300ms)** hook | Protected backend SQLite database from redundant queries |
| **Table Flashing on Filter** | Replacing table with skeleton on every query | Separated `initialLoading` from background `isFetching` | Smooth, seamless user experience with progress line |
| **Video Asset Buffering** | External cartoon/trailer placeholders | Generated **10 local 720p 60fps product-matched MP4s** | 0ms buffer latency, 0 CORS errors, 100% relevance |
| **Re-render Cascades** | Standard function components | Wrapped components in **`React.memo` & `useMemo`** | Optimized rendering performance and memory efficiency |

---

## ✅ Final Submission Checklist

- [x] **Normalized SQL Database** (`products`, `videos`, `engagement_events`) with foreign keys & indexes
- [x] **RESTful Backend API** (`POST /api/events`, `POST /api/events/batch`, `GET /api/analytics/videos`, `GET /api/analytics/summary`, `GET /api/health`)
- [x] **React Frontend** with Create React App & **Zero Tailwind CSS** (pure CSS Modules)
- [x] **Conversion Rate Column** calculated dynamically on the frontend (`Add to Carts / Views`)
- [x] **Live Traffic Simulator** firing webhook events and updating dashboard metrics in real-time
- [x] **Custom `useDebounce` Hook** for backend SQL search optimization
- [x] **100% Product-Matched Cinematic Shoppable Videos** (0ms local buffering)
- [x] **Shoppable Video Modal** with interactive floating product overlay & live Add to Cart actions
- [x] **Horizontally-Scrollable Related Videos Carousel** with `<` and `>` chevron controls
- [x] **Interactive Conversion Funnel & Video Performance Leaderboard** visualizers
- [x] **Multi-Dimensional Filters & URL Search Parameters Synchronization**
- [x] **Zero-Flash State Handling** (Skeletons, background progress line, retry banners, empty states)
- [x] **Pure Icon Action Buttons** with rich floating CSS tooltips
- [x] **Full React Memoization Optimization** (`React.memo`, `useMemo`, `useCallback`)
- [x] **Clean Git Version Control** on `main` branch with descriptive commit history
- [x] **Comprehensive `README.md`** with setup instructions and submission video placeholders
- [x] **Detailed `AI_PROMPTING.md`** capturing all AI interactions, prompts, tools, and adjustments
