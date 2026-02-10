# Modern Sri Lankan Horoscope System

## How to Run
Since this project uses modern ES6 Modules (`import`/`export`), you cannot simply double-click `index.html` to open it in Chrome due to security restrictions (CORS).

**Recommended Method:**
1. Open this folder in VS Code.
2. Install the **"Live Server"** extension.
3. Right-click `index.html` and select **"Open with Live Server"**.

Alternatively, you can use any simple HTTP server (Python, PHP, etc.).
`python -m http.server`

## Features
* **South Indian Chart Style** (Rashi & Navamsa).
* **Lahiri Ayanamsa** (Sidereal Calculation).
* **Local Data Storage** (Dexie.js).
* **Sri Lankan Cities** database.
* **Modern UI** with Tailwind CSS.

## Structure
* `index.html` - Entry point.
* `src/js/engine.js` - Astrological Math.
* `src/js/chartRenderer.js` - Chart Logic.
* `src/js/app.js` - Main Logic.
