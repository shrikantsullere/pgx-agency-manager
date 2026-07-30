# Wireframe & UI Layout Specification: PlayGroundX Agency & Manager System

This document serves as the comprehensive wireframe and UI blueprint for implementing the **PlayGroundX Agency & Manager System**. It maps out the design tokens, layouts, layouts of each view, modal structures, and interactive states.

---

## 1. Global Layout & Design System

### 1.1 Color Palette (Dark Theme / Glassmorphism)
- **Background (App)**: `#0F0E17` (Deep Obsidian Black)
- **Sidebar & Header**: `#161424` (Sleek Dark Slate)
- **Cards & Widgets**: `rgba(30, 27, 47, 0.65)` with `backdrop-filter: blur(12px)` and `border: 1px solid rgba(255, 255, 255, 0.08)`
- **Primary / Agency Accent**: `#7F5AF0` (Vibrant Indigo/Purple)
- **Secondary / Manager Accent**: `#3DA9FC` (Royal Blue)
- **Success / Earnings**: `#2CB67D` (Emerald Green)
- **Warning / Alert**: `#FF8E3C` (Tangerine Orange)
- **Danger / Decline**: `#E53E3E` (Ruby Crimson)
- **Text Primary**: `#FFFFFE` (Pure White)
- **Text Secondary**: `#94A1B2` (Cool Grey)

### 1.2 Typography & Grids
- **Font Family**: `Outfit` (Headings) and `Inter` (Body text)
- **Main Container Grid**: 
  - Sidebar: `260px` fixed width.
  - Header: `70px` fixed height (contains role switcher, wallet display, notifications, profile).
  - Main content: Responsive flex/grid system filling remaining space with dynamic paddings.

---

## 2. Layout Structures (Wireframes)

### 2.1 Common Header & Role Switcher
```
+--------------------------------------------------------------------------------------------------+
| Logo: PlayGroundX  [ Role: [ Agency (Diamond) | Manager (Mike) | Creator (Bella) ] ]  Wallet: $X |
+--------------------------------------------------------------------------------------------------+
```
- **Role Switcher**: Persistent selector at the top center. Switching roles instantly redraws the sidebar and main viewport.
- **Wallet Pill**: Shows net balance for the active account (updates live during transactions).

---

### 2.2 Dashboard 1: Agency Dashboard (Master Console)

#### Sidebar Menu
- 📊 Dashboard (Active)
- 👥 Managers
- 🌟 Direct Creators
- 🔴 Live Now (Live Badge)
- 💸 Earnings
- 📩 Requests
- 📈 Reports
- 💬 Messages
- 💳 Payouts
- ⚙️ Settings

#### Main Viewport (Grid Layout)
```
+--------------------------------------------------------------------------------------------------+
|  Dashboard Overview                                                                              |
|  [Total Managers: 3] [Total Creators: 12] [Live Creators: 4] [Monthly Revenue: $18,450]          |
+--------------------------------------------------------------------------------------------------+
|  [ Agency Hierarchy Map ]                        |  [ Top Earners Widget ]                       |
|  Agency (Diamond)                                |  1. Bella Creator ($4,500)                    |
|  ├── Mike Manager                                |  2. Stella Star   ($3,200)                    |
|  │   ├── Bella Creator                           |  3. Live Streamer ($2,850)                    |
|  │   └── Max Gamer                               +-----------------------------------------------+
|  ├── John Manager                                |  [ Quick Actions ]                            |
|  │   └── Lucy Streamer                           |  [+ Recruit Manager]  [+ Recruit Creator]     |
|  └── Direct (No Manager)                         |  [Send Bulk Msg]      [Payout Settings]       |
|      └── Solo Creator                            |                                               |
+--------------------------------------------------------------------------------------------------+
|  [ Earnings Trend Chart (SVG) ]                  |  [ Pending Partnership Requests ]             |
|  (Interactive revenue over the past 30 days)     |  - To Max Gamer (Split: A:10% M:20% C:70%)    |
|                                                  |  - To Mike Manager (Pending Join)             |
+--------------------------------------------------------------------------------------------------+
```

---

### 2.3 Dashboard 2: Manager Dashboard (Simplified Console)

#### Sidebar Menu
- 📊 Dashboard (Active)
- 👥 My Creators
- 🔴 Live Now
- 💸 Earnings
- 📩 Requests
- 💬 Messages
- 💳 Payouts
- 📈 Reports
- ⚙️ Settings

#### Main Viewport (Grid Layout)
```
+--------------------------------------------------------------------------------------------------+
|  Manager Dashboard (Mike Manager)                                                                |
|  [My Creators: 5]  [Live Creators: 2]  [Monthly Earnings: $3,690]  [Pending Requests: 1]         |
+--------------------------------------------------------------------------------------------------+
|  [ Creator List ]                                |  [ Live Now Monitor ]                         |
|  Name            Status      Revenue Split       |  - Bella Creator: 👁️ 1.2k | Tips: $420         |
|  Max Gamer       Offline     M: 20% | C: 80%     |  - Max Gamer:     👁️ 340  | Tips: $110         |
|  Stella Star     Streaming   M: 15% | C: 85%     +-----------------------------------------------+
|                                                  |  [ Quick Actions ]                            |
|                                                  |  [+ Recruit Creator]  [Message Team]          |
+--------------------------------------------------------------------------------------------------+
|  [ Earnings Breakdown ]                          |  [ Recent Requests ]                          |
|  Daily list of commission earnings split by      |  - Partnership request to Jenny (Pending)     |
|  creator activities.                             |                                               |
+--------------------------------------------------------------------------------------------------+
```

---

### 2.4 Dashboard 3: Creator Dashboard (Management Section Only)

#### Main Viewport Layout
```
+--------------------------------------------------------------------------------------------------+
|  Management & Affiliation Dashboard (Bella Creator)                                              |
+--------------------------------------------------------------------------------------------------+
|  [ Active Agreements ]                                                                           |
|                                                                                                  |
|  Current Agency: Diamond Agency (Commission: 10%)                                                |
|  Current Manager: Mike Manager (Commission: 20%)                                                 |
|  Your Net Share:  70%                                                                            |
|                                                                                                  |
|  [View Agreement Details]   [Request Removal]   [Transfer Request]   [Leave Agency/Manager]      |
+--------------------------------------------------------------------------------------------------+
|  [ Incoming Partnership Invitations ] (Active notifications)                                     |
|                                                                                                  |
|  📩 Request from "Global Agency" & "Sarah Manager"                                               |
|     Proposed Split: Agency 15% | Manager 15% | Creator 70%                                       |
|     [View Detailed Contract]    [ Accept Contract ]    [ Decline ]                               |
+--------------------------------------------------------------------------------------------------+
|  [ Revenue Split Ledger ]                                                                        |
|  Shows split breakdown on recent live stream gifts, tips, and subscriptions.                     |
+--------------------------------------------------------------------------------------------------+
```

---

## 3. Workflow & Modal Wireframes

### 3.1 Modal: Request Partnership (Agency / Manager Recruitment)
Triggers when clicking `[+ Recruit Creator]` or `[+ Recruit Manager]`.

```
+------------------------------------------------------------------------+
|  Recruit Talent: Partnership Proposal                               X  |
+------------------------------------------------------------------------+
|                                                                        |
|  Talent Type:  ( ) Manager   (*) Creator                               |
|  Select Talent: [ Search Username... (e.g. Bella Creator)        ]     |
|                                                                        |
|  Define Revenue Splits (Total must equal 100%):                       |
|                                                                        |
|  Agency Share (%):  [ 10  ] (Read-only if manager recruitment)          |
|  Manager Share (%): [ 20  ]                                            |
|  Creator Share (%): [ 70  ]                                            |
|                                                                        |
|  +------------------------------------------------------------------+  |
|  | Split Visualizer (Dynamic Bar Chart)                             |  |
|  | [Agency 10%] [Manager 20%] [Creator 70%]                         |  |
|  +------------------------------------------------------------------+  |
|                                                                        |
|  [ ] Send to Creator for verification.                                 |
|                                                                        |
|  [ Cancel ]                                       [ Send Request ]     |
+------------------------------------------------------------------------+
```

---

### 3.2 Modal: Live Room Simulator
Triggers when clicking `[Join Stream]` inside the "Live Now" list. Allows interacting with live earnings to demonstrate the split engine in real time.

```
+------------------------------------------------------------------------+
|  Live Stream Room: Bella Creator                                    X  |
+------------------------------------------------------------------------+
|  +-----------------------------------------+  [ Active Agreements ]    |
|  |                                         |  Agency: Diamond (10%)    |
|  |           [ Live Video Stream ]         |  Manager: Mike (20%)      |
|  |             ( Ticking view count )      |  Creator: Bella (70%)     |
|  |                                         |  +----------------------+ |
|  +-----------------------------------------+  | Split Ledger Updates | |
|  Tip Creator:                                 | Tip: $100                |
|  [ $10 ] [ $50 ] [ $100 ] [ Custom: $_____ ]   | - Bella: $70            |
|                                               | - Mike: $20             |
|  [ Send Tip (Simulate Split) ]                | - Diamond: $10          |
|                                               +----------------------+ |
+------------------------------------------------------------------------+
```

---

### 3.3 Modal: Payout & Ledger Details
Triggers when clicking on a transactions list item on the Payouts page.

```
+------------------------------------------------------------------------+
|  Transaction Breakdown (Tx #8942)                                   X  |
+------------------------------------------------------------------------+
|  Date: 2026-06-29 11:15 AM                                             |
|  Type: Subscription Gift (Gross Amount: $100.00)                        |
|                                                                        |
|  Platform Fee (20%):                 $20.00                            |
|  Net Split Amount:                   $80.00                            |
|  ------------------------------------------                            |
|  Creator Split (70% of Net):         $56.00  -> Sent to Bella Wallet   |
|  Manager Split (20% of Net):         $16.00  -> Sent to Mike Wallet    |
|  Agency Split (10% of Net):          $8.00   -> Sent to Diamond Wallet |
+------------------------------------------------------------------------+
```

---

## 4. Interactive State Specification

The application will maintain a single global state in `app.js` with the following variables:
1. `users`: Map of accounts (Agency, Manager, Creator) with names, wallet balances, active connections, and stream status.
2. `requests`: List of active proposals including split values, sender ID, recipient ID, and state (`pending`, `accepted`, `declined`).
3. `ledger`: Log of all transactions generated from tips in the live stream simulator, showing exact splits.
4. `activeRole`: Key representing which user interface is rendered (`agency`, `manager`, `creator`).
