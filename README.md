# StreamPulse — Shoppable Video Analytics Dashboard

A modern, high-performance Full Stack analytics platform for e-commerce storefronts to monitor the engagement, conversion rates, and revenue influence of shoppable videos in real-time.

Built with a normalized **SQLite (SQL)** database, **Node.js / Express REST API**, and a **React (Create React App)** frontend powered by **Modular CSS** (Zero Tailwind CSS).

---

## 📽️ Submission Video Links & Profiles

> **Note for Evaluators**: Please find the required candidate video recordings and repository profiles below:

* 🎥 **30-Second Candidate Pitch (YouTube)**: [Watch Uzair's 30-Second Candidate Pitch](https://youtu.be/CdtS0g9Pykw)
* 🖥️ **Technical Walkthrough & Architecture Demo**: [Watch Uzair's Full-Stack Technical Walkthrough](https://drive.google.com/file/d/179R-rCHiD2mTi-prK6xQn0lRAmxXdwvm/view?usp=drive_link)
* 🐙 **Public GitHub / Open-Source Contributions**: [https://github.com/uzairansari11](https://github.com/uzairansari11)

---

## 🌟 Key Features

1. **Normalized SQL Database**:
   * SQLite relational database modeling `products`, `videos`, and `engagement_events` with foreign key cascades and indexing on `(video_id, event_type)`.
   * High concurrency Write-Ahead Logging (`WAL` mode) for non-blocking concurrent reads and writes.

2. **Real-Time Video Analytics API**:
   - `GET /api/analytics/videos`
  - **Query Parameters**:
    - `page` (default: 1): Page number.
    - `limit` (default: 10, max: 100): Records per page.
    - `sort_by` (`views`, `clicks`, `add_to_carts`, `conversion_rate`, `title`, `price`): Target sorting field.
    - `order` (`asc`, `desc`): Sort direction.
    - `search`: Filter matching video titles or linked product names.
    - `tier` (`all`, `top` [≥10% CR], `moderate` [5-10% CR], `low` [<5% CR]): Performance conversion tier.
    - `min_views` (e.g. `100`, `300`, `500`): Minimum threshold views.
  - **Response**: Paginated records with aggregated total views, clicks, add_to_carts, calculated conversion rate, CTR, and metadata.
   * `POST /api/events`: Ingests simulated webhook traffic for user engagement events (`view`, `click`, `add_to_cart`).
   * `GET /api/analytics/summary`: Provides global merchant KPIs (Total Views, CTR, Conversions, Cart Value Influence).

3. **Modern Merchant Dashboard (React + CSS Modules)**:
   * **Calculated Conversion Rate Column**: Dynamic calculation on the frontend (`Add to Carts / Views`) formatted as percentages with color-coded performance badges.
   * **Live Webhook Traffic Simulator**:
     * *Single Event Simulation*: Dispatches random or targeted webhook payloads to `POST /api/events` and automatically triggers a seamless live table refresh.
     * *Burst Traffic Simulation*: Simulates high-volume traffic (+10 events).
   * **Interactive Shoppable Video Player Modal**: Merchants can click on any video to watch the video with a floating shoppable product card overlay and click "Add to Cart" directly to dispatch real-time events.
   * **Zero Tailwind Constraint**: Built using semantic HTML and component-scoped **CSS Modules** (`*.module.css`) with custom CSS variables.

---

## 🏛️ System Architecture

```
shoppable-video-analytics/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # SQLite connection (better-sqlite3) & WAL mode
│   │   ├── db/
│   │   │   ├── schema.sql           # Normalized DDL schema with indexes
│   │   │   └── seed.js              # Realistic seed script (products, videos, 5500+ events)
│   │   ├── services/
│   │   │   ├── analyticsService.js  # SQL Aggregation, metrics & video queries
│   │   │   └── eventsService.js     # Cached prepared statements & event transactions
│   │   ├── controllers/
│   │   │   ├── eventsController.js  # Event ingestion handler
│   │   │   └── analyticsController.js # Aggregated metrics & summary queries
│   │   ├── middleware/
│   │   │   ├── validator.js         # Schema & query validation
│   │   │   └── errorHandler.js      # Centralized error handling
│   │   ├── routes/
│   │   │   ├── eventsRoutes.js      # /api/events
│   │   │   └── analyticsRoutes.js   # /api/analytics
│   │   └── server.js                # Express app entry point (port 5001)
├── frontend/
│   ├── public/
│   │   ├── videos/                  # 10 local 720p 60fps cinematic shoppable video streams
│   │   ├── images/                  # High-definition thumbnail image assets
│   │   └── index.html               # Semantic HTML template with typography
│   └── src/
│       ├── api/
│       │   └── client.js            # API client service layer
│       ├── components/
│       │   ├── Navbar/              # Header, text brand & connection indicator
│       │   ├── MetricCards/         # KPI Summary cards
│       │   ├── ConversionVisualizer/# Shoppable Funnel & Video Leaderboard Visualizers
│       │   ├── TrafficSimulator/    # Webhook simulation action bar
│       │   ├── VideoTable/          # Paginated data table with calculated CR & tooltips
│       │   ├── VideoModal/          # Shoppable player preview with related carousel
│       │   ├── Pagination/          # Page & limit controls
│       │   └── Toast/               # Real-time event notifications
│       ├── hooks/
│       │   ├── useDebounce.js       # Dedicated 300ms query debouncing hook
│       │   └── useAnalytics.js      # Custom state & fetching hook
│       ├── utils/
│       │   └── formatters.js        # Number, currency, and percentage formatters
│       ├── App.jsx                  # Main dashboard layout
│       ├── App.module.css           # Layout CSS module
│       ├── index.css                # Global design system tokens & tooltip system
│       └── index.js                 # React 18 DOM root
├── AI_PROMPTING.md                  # Mandatory AI Prompt Engineering Log (Phases 1-13)
├── package.json                     # Root workspace orchestrator
└── README.md                        # Documentation & setup guide
```

---

## 💾 Database Schema (Normalized SQLite)

```sql
-- 1. Products Entity
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL CHECK(price >= 0),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Videos Entity
CREATE TABLE videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    video_url TEXT NOT NULL,
    thumbnail_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. EngagementEvents Entity
CREATE TABLE engagement_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    video_id INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL CHECK(event_type IN ('view', 'click', 'add_to_cart')),
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Composite index for single-pass conditional aggregation
CREATE INDEX idx_events_type_video ON engagement_events(video_id, event_type);
```

---

## 🚀 Getting Started & Local Setup

### Prerequisites
* **Node.js**: v18+ or v20+ recommended
* **npm**: v8+

---

### Step 1: Install Dependencies
Run from the root directory to install dependencies for both the backend and frontend:

```bash
# Install backend & frontend dependencies
npm run install:all
```

*(Alternatively, run `npm install` inside `/backend` and `npm install` inside `/frontend`)*

---

### Step 2: Seed the Database
Seed the SQLite database with realistic e-commerce products, shoppable videos, and 5,500+ initial engagement events:

```bash
npm run seed
```

---

### Step 3: Start the Application

You can run both the backend server and frontend development server concurrently with a single command:

```bash
npm run dev
```

Or run them individually:

```bash
# Terminal 1: Backend Server (starts on http://localhost:5001)
npm run server

# Terminal 2: Frontend Client (starts on http://localhost:3000)
npm run client
```

* 🌐 **Frontend Dashboard**: Open [http://localhost:3000](http://localhost:3000)
* 📊 **Backend Health Check**: [http://localhost:5001/api/health](http://localhost:5001/api/health)
* 📈 **Video Analytics Endpoint**: [http://localhost:5001/api/analytics/videos](http://localhost:5001/api/analytics/videos)

---

## 📡 REST API Reference

### 1. Ingest Engagement Event
* **Endpoint**: `POST /api/events`
* **Description**: Simulates webhook traffic from merchant storefronts.
* **Payload**:
```json
{
  "video_id": 1,
  "event_type": "add_to_cart"
}
```
* **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Engagement event ingested successfully",
  "data": {
    "id": 5576,
    "video_id": 1,
    "video_title": "Deep Focus & ANC Sound Test",
    "event_type": "add_to_cart",
    "timestamp": "2026-08-25 17:00:00"
  }
}
```

### 2. Fetch Video Analytics
* **Endpoint**: `GET /api/analytics/videos?page=1&limit=10&sort_by=views&order=desc&search=`
* **Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Deep Focus & ANC Sound Test",
      "video_url": "https://...",
      "thumbnail_url": "https://...",
      "product_id": 1,
      "product_name": "Ultra-Comfort Noise Cancelling Headphones",
      "product_price": 249.99,
      "views": 421,
      "clicks": 125,
      "add_to_carts": 39,
      "conversion_rate": 0.0926,
      "click_through_rate": 0.2969
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total_records": 10,
    "total_pages": 1,
    "has_next": false,
    "has_prev": false
  }
}
```

### 3. Fetch Global Merchant Summary
* **Endpoint**: `GET /api/analytics/summary`
* **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "total_videos": 10,
    "total_products": 10,
    "total_views": 3960,
    "total_clicks": 1248,
    "total_conversions": 381,
    "total_cart_value": 38240.50,
    "overall_conversion_rate": 0.0962,
    "overall_ctr": 0.3152
  }
}
```

---

## 🤖 AI Prompting Documentation
A detailed log of all AI prompts, context, tools, and code adjustments is maintained in [AI_PROMPTING.md](file:///Users/uzairansari/Desktop/untitled%20folder/AI_PROMPTING.md).
