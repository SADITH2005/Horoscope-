# Project: Modern Sri Lankan Horoscope System (UX/UI Edition)

## 1. Project Overview
A professional, high-performance web application to generate South Indian style astrological charts. This system focuses on a "Mobile-First" approach, ensuring a premium user experience with real-time feedback and local data persistence.

---

## 2. Professional UI/UX Requirements
* **Modern Aesthetic:** Using a deep "Midnight Blue" or "Spiritual Purple" theme with gold/amber accents for a premium feel.
* **Split View Layout (Desktop):** * **Left Column:** Lagna Chart (Main).
    * **Right Column:** Nawansha Chart (Divisional).
* **Stacked View (Mobile):** Charts should stack vertically with smooth scrolling.
* **Interactive Charts:** Hovering over a house should highlight it; clicking a planet should show its specific degrees and status (Retrograde, Exalted, etc.).
* **Export Feature:** Ability to download the chart as an Image (PNG) or PDF.
* **Input UX:** Use a multi-step form or a clean modal for data entry to avoid cluttering the main screen.

---

## 3. Technical Stack (Updated)
* **Frontend:** HTML5, Tailwind CSS (Custom Configuration).
* **Icons:** Lucide-React or FontAwesome for spiritual/zodiac icons.
* **State & Storage:** Dexie.js (for high-speed local data handling).
* **Chart Rendering:** SVG-based grid for crisp, scalable charts on any screen.
* **Timezone Logic:** Moment-timezone or Luxon (to force +5:30 regardless of user location).

---

## 4. UI Architecture & Components

### A. The Input Panel (The "Birth Details" Form)
* **Tailwind Classes:** `bg-slate-900/50 backdrop-blur-md border border-slate-700 p-6 rounded-2xl`
* **Fields:**
    * `Name`: Text input.
    * `Date`: Custom date picker.
    * `Time`: 24-hour format picker.
    * `Location`: Searchable dropdown (using a SL city JSON list).

### B. The Chart Grid (The 4x4 Magic)
The South Indian chart is not a standard grid. It’s a 12-house ring.
* **Layout Logic:** * Use `grid-cols-4` and `grid-rows-4`.
    * Houses 1, 2, 3, 4 (Top row).
    * Houses 12, (Empty Middle), 5 (Middle rows).
    * Houses 11, (Empty Middle), 6 (Middle rows).
    * Houses 10, 9, 8, 7 (Bottom row).
* **Styling:** `border-[1px] border-amber-500/30 bg-slate-800 p-2 min-h-[100px] flex flex-col items-center justify-center`.

### C. Sidebar / Results Panel
* **Planet Table:** A clean list showing each planet, its longitude, Rashi, and Nakshatra.
* **Lagna Info:** A summary card showing "Your Lagna is [Leo]" with a brief description.

---

## 5. Directory Structure (UI Focused)
```text
/
├── index.html              # Main UI structure
├── /src
│   ├── css/
│   │   └── input.css       # Tailwind directives
│   ├── js/
│   │   ├── chartRenderer.js# SVG Drawing logic for charts
│   │   ├── engine.js       # Astrology calculations (+5:30 logic)
│   │   ├── storage.js      # Dexie.js wrapper
│   │   └── app.js          # Main UI controller
│   └── data/
│       └── sl-cities.json  # Database of SL cities & Lat/Long
└── /public
    └── assets/             # Zodiac icons and fonts