# AI Prompting & Engineering Log (`AI_PROMPTING.md`)

This log documents the AI prompts, engineering thought process, architectural rationale, and manual refinements used throughout the development of the **Shoppable Video Analytics Dashboard**.

---

## 1. Project Initialization & Requirements Breakdown

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Analyzing the technical evaluation assignment, extracting core constraints (e.g., No Tailwind CSS, SQLite, React frontend, Node/Express backend), and organizing a clean monorepo architecture.
* **Exact Prompt Used**:
  > *"Welcome to the technical evaluation phase for the Full Stack Developer role... please make a summary what we have to in this assignment and structure the full architecture."*
* **Outcome & Adjustments**:
  * **Outcome**: The AI generated a structured project breakdown outlining the relational SQL schema, REST API endpoints, React dashboard components, traffic simulation requirements, and mandatory documentation deliverables.
  * **Manual Adjustments**: Confirmed the database model does not require machine learning/AI models and clarified that video storage should store CDN/streaming URLs in SQLite rather than raw binary BLOBs.

---

## 2. Normalized SQLite Database Design & Indexing

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Designing a normalized SQL schema in SQLite supporting `Products`, `Videos`, and `EngagementEvents` (`view`, `click`, `add_to_cart`) with high-concurrency throughput.
* **Exact Prompt Used**:
  > *"Design a normalized SQL database in SQLite with Products (ID, Name, Price, CreatedAt), Videos (ID, ProductID, VideoURL, Title), and EngagementEvents (ID, VideoID, EventType, Timestamp). Ensure foreign key cascades, proper data types, and index optimizations for real-time aggregations."*
* **Outcome & Adjustments**:
  * **Outcome**: The AI produced the DDL SQL schema with foreign key constraints and standard table definitions.
  * **Manual Adjustments**:
    1. Added composite index `CREATE INDEX idx_events_type_video ON engagement_events(video_id, event_type);` to make multi-condition aggregations single-pass.
    2. Enabled SQLite Write-Ahead Logging (`PRAGMA journal_mode = WAL;`) and Foreign Key enforcement (`PRAGMA foreign_keys = ON;`) to prevent database table locking during rapid simulated webhook traffic.
    3. Created a realistic database seeder with 10 catalog products, 10 shoppable videos, and 5,500+ realistic user engagement events with natural time offsets.

---

## 3. Backend REST API & SQL Aggregation Engine

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Developing `POST /api/events` for webhook ingestion and `GET /api/analytics/videos` with server-side pagination, sorting, search, and metric aggregation.
* **Exact Prompt Used**:
  > *"Write an Express controller and optimized SQL query for SQLite that returns paginated video analytics (total views, clicks, add_to_cart, conversion rate) by joining videos, products, and events without causing cartesian explosion. Also create the event ingestion endpoint."*
* **Outcome & Adjustments**:
  * **Outcome**: The AI generated the Express router, validation middleware, and aggregation queries using `COUNT(CASE WHEN event_type = ... THEN 1 END)`.
  * **Manual Adjustments**:
    1. Added edge-case protection: `ROUND(CASE WHEN COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) > 0 THEN CAST(COUNT(CASE WHEN e.event_type = 'add_to_cart' THEN 1 END) AS REAL) / COUNT(CASE WHEN e.event_type = 'view' THEN 1 END) ELSE 0 END, 4)` to eliminate divide-by-zero errors when newly added videos have 0 views.
    2. Added global summary endpoint `GET /api/analytics/summary` to compute aggregate storefront metrics and total cart value influence.
    3. Implemented a batch ingestion endpoint `POST /api/events/batch` wrapped in a SQLite transaction for high-volume stress testing.

---

## 4. Frontend Architecture & Strict No-Tailwind Constraint

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Building the React frontend using Create React App (`react-scripts`) and pure CSS Modules, strictly adhering to the assignment's "No Tailwind CSS" constraint.
* **Exact Prompt Used**:
  > *"Build the frontend with React using Create React App (CRA) and CSS Modules. Implement the KPI Metric cards, the paginated Video Data Table with frontend-calculated Conversion Rate (Add to Carts / Views), and the Live Traffic Simulator with zero Tailwind CSS."*
* **Outcome & Adjustments**:
  * **Outcome**: The AI built a complete component hierarchy (`Navbar`, `MetricCards`, `TrafficSimulator`, `VideoTable`, `Pagination`, `Toast`, `VideoModal`) using scoped `.module.css` stylesheets.
  * **Manual Adjustments**:
    1. Replaced generic color schemes with modern custom CSS design tokens (glassmorphism backdrops, high-contrast typography using *Plus Jakarta Sans*, and dynamic badges for conversion rates).
    2. Enhanced the Conversion Rate display in `VideoTable.jsx` to dynamically compute `(add_to_carts / views)` on the client and render a colored visual progress bar based on performance tiers.
    3. Built an interactive **Shoppable Video Modal** that renders the video alongside a floating interactive product card allowing direct "Add to Cart" interactions that fire real-time webhook events.

---

## 5. Live Traffic Simulation Engine

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Implementing the frontend traffic simulator button to fire random payloads to `POST /api/events` and trigger real-time table data refresh.
* **Exact Prompt Used**:
  > *"Create a Traffic Simulator component with a primary 'Simulate Random Traffic' button that dispatches payloads to POST /api/events and refreshes the table immediately. Also add custom event and burst simulation options."*
* **Outcome & Adjustments**:
  * **Outcome**: The AI provided the button and trigger flow with toast notifications.
  * **Manual Adjustments**:
    1. Weighted the random event distribution (65% views, 25% clicks, 10% conversions) to replicate genuine e-commerce conversion funnels.
    2. Added a "Burst Simulation" (+10 events) option and row-level `+ Cart` buttons for immediate granular testing on specific videos.

---

## 6. Port Collision & Build Verification

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Resolving backend port collisions on macOS (AirPlay Receiver on port 5000) and ensuring clean build execution.
* **Exact Prompt Used**:
  > *"Fix port 5000 EADDRINUSE error and ensure frontend proxy and backend server communicate smoothly."*
* **Outcome & Adjustments**:
  * **Outcome**: Shifted the backend port default to `5001` and configured the CRA package proxy (`"proxy": "http://localhost:5001"`).
  * **Manual Adjustments**: Cleaned unused imports to ensure `npm run build` succeeds with zero lint warnings.

## 7. Vercel Monochrome Design System & Responsive Modal Refinements

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Refactoring the visual design system to a high-contrast Vercel-style black & white aesthetic with a single application-wide font (`Inter`), clean tabular alignment, and responsive modal sizing.
* **Exact Prompt Used**:
  > *"Make UI very professional, use one font only for entire application, use Vercel-like theme (black and white, not blue gradient and all), make very responsive, clean, and well structured, and fix modal viewport clipping."*
* **Outcome & Adjustments**:
  * **Outcome**: Migrated all component stylesheets to pure grayscale design tokens (`#000000`, `#0a0a0a`, `#1f1f1f`, `#ffffff`).
  * **Manual Adjustments**:
    1. Unified the application under a single Google Font (`Inter`).
    2. Re-architected `VideoTable.jsx` to right-align numeric metrics, add `tabular-nums` formatting, implement thumbnail fallback handling for broken images, and restyle action pills.
    3. Fixed the `VideoModal` viewport constraints (`max-height: 88vh; object-fit: contain;`) so headers, controls, and floating shoppable product overlays remain inside the screen without clipping. Added an `Escape` key listener for quick keyboard dismissal.

## 8. URL Search Parameters Synchronization & Deep Linking

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Enabling bidirectional synchronization between dashboard query state (`page`, `limit`, `sort_by`, `order`, `search`) and browser URL search parameters.
* **Exact Prompt Used**:
  > *"Also maintain search params in URLs so filters, pagination, and sorting are bookmarkable and survive page reloads."*
* **Outcome & Adjustments**:
  * **Outcome**: Updated `useAnalytics.js` to read query parameters on initialization and update `window.location.search` via `window.history.replaceState`.
  * **Manual Adjustments**:
    1. Cleaned URL representations (omitted default values like `page=1` or `sort_by=views` when at default to keep the URL concise: e.g., `?search=linen&page=2`).
    2. Added a `popstate` event listener to support native browser Back / Forward history navigation without reloading the page.

---

## 9. Comprehensive Loading, Error, and Empty States Architecture

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Eliminating table flashing during active typing/filtering and adding resilient handling for loading, error, and empty states.
* **Exact Prompt Used**:
  > *"When I apply filter table flashes, fix that also. Ensure proper handling of loading, error, and empty states across all components with optimistic live synchronization."*
* **Outcome & Adjustments**:
  * **Outcome**: Added 220ms search debouncing and separated `initialLoading` from background `isFetching`.
  * **Manual Adjustments**:
    1. Built an animated indeterminate top-line fetching bar (`fetchingProgressLine`) so table rows stay visible and transition smoothly without unmounting or flashing skeleton bars on filter changes.
    2. Implemented instant optimistic updates in `useAnalytics.js` when clicking "Add to Cart", updating both table metrics and global KPI summaries with zero latency before background SQLite reconciliation.
    3. Added a clean Vercel-style Error State with an explicit "Retry Connection" button.
    4. Added a contextual Empty State with a "Clear Active Filter" button when search queries yield 0 results.

## 10. Video Stream Optimization, Reusable UI Components & State Polishing

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Enhancing video stream buffering/playback speed, building modular custom UI components (`Button`, `Badge`, `Card`), and handling loading, error, and empty states.
* **Exact Prompt Used**:
  > *"Use good videos that play without buffering delays. Make custom components and ensure proper handling of loading, error, and empty states across all UI surfaces."*
* **Outcome & Adjustments**:
  * **Outcome**: Updated the database seeder with direct, ultra-fast W3C/MDN MP4 streams and built a modular UI component library.
  * **Manual Adjustments**:
    1. Replaced slower bucket URLs with tested lightweight video streams, configuring `playsInline`, `muted` for autoplay compliance, `controls`, and `preload="auto"`.
    2. Added video buffering state (`videoLoading` with spinner overlay) and a stream error recovery state (`videoError` with direct "Retry Stream" button).
    3. Created modular custom components in `components/ui/` (`Button`, `Badge`, `Card`) for reusable UI patterns.
    4. Added dynamic connection indicators in `Navbar` showing live SQLite connection or server disconnection.

## 11. Multi-Dimensional Filter Architecture (Backend & Frontend)

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Building full-stack filtering across backend SQL queries and frontend controls.
* **Exact Prompt Used**:
  > *"Use proper filters in frontend and backend please."*
* **Outcome & Adjustments**:
  * **Outcome**: Built dynamic SQL `HAVING` and `WHERE` filter queries in backend and a filter toolbar in frontend.
  * **Manual Adjustments**:
    1. **Backend SQL Engine (`analyticsController.js` & `validator.js`)**:
       - Added support for `tier` (`all`, `top` [CR ≥ 10%], `moderate` [5% ≤ CR < 10%], `low` [CR < 5%]).
       - Added support for `min_views` (`views >= ?`) with subquery-based `COUNT(*)` for accurate pagination.
    2. **Frontend Filter Toolbar (`VideoTable.jsx` & `useAnalytics.js`)**:
       - Built interactive conversion tier pills with active state indicators.
       - Built a `min_views` threshold dropdown (`All`, `100+ Views`, `300+ Views`, `500+ Views`).
       - Built active filter chips with individual dismiss buttons and a one-click **"Reset Filters"** action.
       - Synchronized `tier` and `min_views` with browser URL search parameters (`?tier=top&min_views=100&search=coffee`).

---

## 12. Product-Associated Media & Related Shoppable Videos

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Associating relevant media streams with products and building a "Related Shoppable Videos" discovery component in the interactive player modal.
* **Exact Prompt Used**:
  > *"Use related video for products."*
* **Outcome & Adjustments**:
  * **Outcome**: Enhanced the video modal player with an interactive "Related Shoppable Videos" strip.
  * **Manual Adjustments**:
    1. Ensured each product is paired with relevant video metadata and instant-playback MP4 media.
    2. Implemented a "Related Shoppable Videos" grid inside `VideoModal.jsx` displaying related products, prices, and thumbnail overlays.
    3. Enabled 1-click video switching inside the modal player (`onSelectVideo`), allowing seamless navigation across related shoppable videos without closing the modal.

---

## 13. Direct Product-Matched Local Video Streams

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash & ffmpeg)
* **The Context/Task**: Replacing external cartoon/trailer placeholders with exact product-matched shoppable video creatives.
* **Exact Prompt Used**:
  > *"Videos are unrelated to products (e.g. animated rabbit showing for desk setup). Use real, related product videos."*
* **Outcome & Adjustments**:
  * **Outcome**: Generated 10 cinematic, smooth 60fps 720p product video creatives and bundled them locally in `frontend/public/videos/`.
  * **Manual Adjustments**:
    1. Paired every single product with high-resolution photography and generated custom looping motion video streams (`/videos/desk_setup.mp4`, `/videos/coffee.mp4`, `/videos/headphones.mp4`, `/videos/keyboard.mp4`, etc.).
    2. Re-seeded the SQLite database with exact relative media paths (`/videos/...` and `/images/...`).
    3. Eliminated CORS blocks and network buffering latency, achieving **0ms instant playback** with 100% visual relevance to each shoppable item.

---

## 14. Smooth Horizontal Carousel Navigation & Responsive Strip

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Resolving horizontal truncation and adding smooth horizontal scroll controls to the "Related Shoppable Videos" strip inside the modal.
* **Exact Prompt Used**:
  > *"Related shoppable videos strip is not scrolling and clipped on the right. Fix horizontal scrolling and add controls."*
* **Outcome & Adjustments**:
  * **Outcome**: Built an interactive horizontal scroll carousel with touch/mouse scroll support and dedicated Left/Right navigation chevron buttons.
  * **Manual Adjustments**:
    1. Replaced rigid grid wrapping with a responsive flex track (`display: flex; overflow-x: auto; scrollbar-width: thin`).
    2. Added `carouselRef` with Left and Right chevron navigation controls (`scrollBy({ left: ±260, behavior: 'smooth' })`).
    3. Styled each card with fixed `flex: 0 0 230px` width so titles and prices never clip.

## 15. Iconography, High-Contrast Palette & UI Cleanliness

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Elevating UI aesthetics with modern Lucide iconography, refined monochrome tokens, clean borders, and subtle glow highlights.
* **Exact Prompt Used**:
  > *"Make more clean, use good icons, proper colors, and refine all UI surfaces."*
* **Outcome & Adjustments**:
  * **Outcome**: Refined global design tokens (`--bg-surface: #09090b`, `--border-subtle: #27272a`, `--status-emerald: #22c55e`) and integrated modern Lucide icons.
  * **Manual Adjustments**:
    1. Replaced generic icons with crisp, context-specific symbols (`MousePointerClick`, `Eye`, `ShoppingBag`, `TrendingUp`, `Activity`, `Sparkles`, `SlidersHorizontal`).
    2. Polished `MetricCards` with elevated dark cards, top gradient accent lines, and clear typography hierarchy (`tabular-nums`).
    3. Streamlined `TrafficSimulator` with a live emerald status dot (`pulseDot`), clean event selector pills, and high-contrast buttons.
    4. Enhanced `VideoTable` with clear column icons, subtle row hover backgrounds (`#111114`), and progress meter fills.

## 16. Glassmorphic Navigation Bar & Brand Identity Redesign

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Redesigning the application header with glassmorphism, glowing brand mark, workspace scope pills, and keyboard shortcut indicators.
* **Exact Prompt Used**:
  > *"Improve this also (header / navbar visual hierarchy)."*
* **Outcome & Adjustments**:
  * **Outcome**: Built a sticky glassmorphic navigation header (`backdrop-filter: blur(16px)`).
  * **Manual Adjustments**:
    1. Redesigned the logo mark with a subtle radial glow and crisp geometric branding (`StreamPulse PRO`).
    2. Added center scope segmented navigation tabs (`Dashboard` and `Live Ingestion`).
    3. Added a glowing live emerald connection status badge (`SQLite WAL Connected`).
    4. Enhanced the `Sync Data` action button with keyboard shortcut badge (`⌘R`) and spin animations.

## 17. Interactive Workspace Navigation Tabs

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Connecting the top navigation tabs (`Dashboard` and `Live Ingestion`) to active state management and smooth section navigation.
* **Exact Prompt Used**:
  > *"Make this work (navbar navigation tabs switching)."*
* **Outcome & Adjustments**:
  * **Outcome**: Wired `activeTab` state (`'dashboard' | 'simulator'`) with smooth scrolling and active tab pill styling.
  * **Manual Adjustments**:
    1. Added `activeTab` state in `App.jsx` and connected click handlers in `Navbar.jsx`.
    2. Clicking `Dashboard` sets the active tab and smoothly scrolls to the top of the analytics overview.
    3. Clicking `Live Ingestion` activates the simulator tab and centers the `TrafficSimulator` webhook console with smooth scroll behavior.

## 18. Webhook Ingestion Simulator vs Table Filter Distinction

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Clarifying the distinction between the webhook traffic simulator and table filters.
* **Exact Prompt Used**:
  > *"Is this dropdown for filtering or something? Clarify the role of the simulator vs table filters."*
* **Outcome & Adjustments**:
  * **Outcome**: Updated the Traffic Simulator UI with explicit numbered labels (`1. Select Target Video to Receive Event`, `2. Event Action`), an endpoint badge (`POST /api/events`), and clear action buttons.
  * **Manual Adjustments**:
    1. Made it immediately clear that this tool simulates incoming customer traffic (`views`, `clicks`, `add_to_carts`) from a storefront to test real-time dashboard analytics.
    2. Kept the actual table analytics filters clearly grouped under **Shoppable Video Performance** (`Conversion Tier`, `Min Views`, `Search`, and `Sorting`).

## 19. Navbar Minimalist Streamlining

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Removing redundant center tabs to keep the header minimal, ultra-clean, and focused.
* **Exact Prompt Used**:
  > *"Why is this tab for? Streamline the header for maximum clarity."*
* **Outcome & Adjustments**:
  * **Outcome**: Removed unnecessary center tabs, leaving a clean, high-contrast Vercel-style header with brand identity on the left and connection status + sync action on the right.

## 20. Conversion Funnel & Performance Leaderboard Visualizations

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Building rich, interactive visualizations to represent conversion drop-off rates and top-performing shoppable video assets.
* **Exact Prompt Used**:
  > *"Better visualization for frontend also."*
* **Outcome & Adjustments**:
  * **Outcome**: Built `ConversionVisualizer.jsx` with two visual benchmark modules using pure React, semantic HTML, and CSS Modules (**zero Tailwind CSS**):
    1. **Shoppable Conversion Funnel**: Visualizes 3-stage drop-off (Impressions ➡️ Product Clicks ➡️ Add to Cart Conversions) with dynamic progress fills, Click-through Rate (CTR), and Click-to-Cart velocity indicators.
    2. **Leaderboard Visualizer**: Interactive top 5 video performance bar chart with toggleable metric modes (`Top CR` vs `Most Views`), leader glow badges, and live store traffic benchmarks.

## 21. Codebase Cleanup & Zero-Dead-Code Audit

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Performing a full-stack audit across backend and frontend to eliminate any unused imports, dead files, or superfluous code.
* **Exact Prompt Used**:
  > *"Please make sure no unnecessary things are there, remove all unnecessary things for backend and frontend also."*
* **Outcome & Adjustments**:
  * **Outcome**: Verified that every file, route, component, and style is strictly necessary, fully utilized, and adhering to architectural constraints.
  * **Manual Adjustments**:
    1. Removed all unused icon imports and dead state variables in `MetricCards`, `TrafficSimulator`, and `App.jsx`.
    2. Verified zero unused CSS classes and ensured `Card.module.css` is cleanly scoped.
    3. Confirmed production build runs with **0 errors and 0 warnings**.

## 22. Header Simplification & Logo Removal

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Simplifying the navigation header to a pure, clean typography brand without extra badges or logo marks.
* **Exact Prompt Used**:
  > *"Keep it simple. Remove logo."*
* **Outcome & Adjustments**:
  * **Outcome**: Refactored `Navbar.jsx` and `Navbar.module.css` to render a clean, high-contrast text brand (`StreamPulse`) paired with connection status and sync button.

## 23. Custom `useDebounce` Hook & Tooltipped Action Buttons

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Adding a custom debouncing hook (`useDebounce`) to debounce search inputs before querying SQLite on the backend, and refining table actions with tooltipped icon buttons (`Preview` and `+ Cart`).
* **Exact Prompt Used**:
  > *"Improve this also searching make sure happening in backend and use debouncing hook in frontend. Why remove add to cart button, use icons with tooltips."*
* **Outcome & Adjustments**:
  * **Outcome**: Built `useDebounce.js` with a 300ms debounce interval, wired it to `GET /api/analytics/videos?search=...`, and added both `Preview` and `+ Cart` buttons with descriptive tooltip tags (`title="..."`).
  * **Manual Adjustments**:
    1. Ensured the search term is processed directly by the backend SQL query: `WHERE (v.title LIKE ? OR p.name LIKE ?)`.
    2. Styled the action button group (`.actionBtnGroup`) with high-contrast icon buttons and hover feedback.
    3. Verified 0 build errors and 0 warnings.

## 24. Action Button Layout Fix & Text Wrapping Resolution

* **Tool Used**: Antigravity IDE (Gemini 3.7 Flash)
* **The Context/Task**: Resolving unexpected multi-line text wrapping in the `+ Cart` action button inside table rows.
* **Exact Prompt Used**:
  > *"Fix this (button text wrapping across multiple lines)."*
* **Outcome & Adjustments**:
  * **Outcome**: Added `white-space: nowrap`, consistent `height: 28px`, inline flex centering, and expanded cell min-width (`185px`) to ensure buttons render in a single horizontal row with proper tooltips.

---

## 25. Final Submission Checklist

- [x] Normalized SQL Database with `products`, `videos`, `engagement_events` tables
- [x] RESTful API (`POST /api/events`, `GET /api/analytics/videos` with pagination & multi-filter aggregation)
- [x] React Frontend with Create React App & CSS Modules
- [x] **Zero Tailwind CSS** constraint strictly enforced
- [x] Conversion Rate column calculated on frontend (`Add to Carts / Views`)
- [x] "Simulate Traffic" button firing webhook traffic and refreshing data
- [x] **Custom `useDebounce` hook connected to backend SQL search**
- [x] **Tooltipped Action Buttons (`Preview` & `+ Cart`) in Table Rows with Zero Text Wrapping**
- [x] **Interactive Conversion Funnel & Video Performance Leaderboard Visualizations**
- [x] **Clean, Minimalist Monochrome UI with single font (`Inter`) & high-contrast tokens**
- [x] **100% Product-Matched Cinematic Shoppable Video Streams (0ms local buffer)**
- [x] **Smooth Horizontally-Scrollable "Related Shoppable Videos" Carousel with Chevron Controls**
- [x] **Comprehensive Multi-Dimensional Filters (Search, Conversion Tier, Min Views, Multi-Column Sorting)**
- [x] **URL search parameters persistence (`page`, `limit`, `sort_by`, `order`, `search`, `tier`, `min_views`)**
- [x] **Zero-flash debounced search & smooth background fetching**
- [x] **Comprehensive Loading, Error (Retry), and Empty states across all components**
- [x] **Zero dead code, 0 unused imports, 0 build warnings**
- [x] Reusable custom UI components (`Button`, `Badge`, `Card`)
- [x] Detailed `README.md` with setup instructions & video links
- [x] Comprehensive `AI_PROMPTING.md` recording all interactions, prompts, tools, and adjustments


















