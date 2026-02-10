window.Engine = window.Engine || {};

// --- 1. CONSTANTS & DATA ---
const ZODIAC = [
    'Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Kataka (Cancer)', 
    'Simha (Leo)', 'Kanya (Virgo)', 'Thula (Libra)', 'Vrischika (Scorpio)', 
    'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'
];

const NAKSHATRAS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
    'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

const D2R = Math.PI / 180.0;
const R2D = 180.0 / Math.PI;

// --- 2. MATH HELPERS ---
function normalize(deg) {
    deg = deg % 360;
    return deg < 0 ? deg + 360 : deg;
}

function getDMS(deg) {
    const d = Math.floor(deg);
    const m = Math.floor((deg - d) * 60);
    return { d, m };
}

function getJulianDay(year, month, day, hour, min, tzOffset) {
    // Convert Local Time to UTC properly
    // Sri Lanka is +5.30. So we subtract 5.5 hours to get UTC.
    let h_utc = hour - Math.floor(tzOffset);
    let m_utc = min - (tzOffset % 1) * 60;
    
    // Adjust logic if minutes go negative
    if (m_utc < 0) { m_utc += 60; h_utc -= 1; }
    
    // Standard JD Formula
    if (month <= 2) { year -= 1; month += 12; }
    const A = Math.floor(year / 100);
    const B = 2 - A + Math.floor(A / 4);
    
    const day_fraction = (h_utc + m_utc / 60.0) / 24.0;
    const jd = Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + day_fraction + B - 1524.5;
    return jd;
}

// --- 3. ASTRO LOGIC (Simplified VSOP87) ---

function getLahiriAyanamsa(jd) {
    const t = (jd - 2451545.0) / 36525.0;
    return 23.854722 + 1.39629167 * t;
}

function getSunLong(jd) {
    const T = (jd - 2451545.0) / 36525.0;
    const L0 = normalize(280.46646 + 36000.76983 * T);
    const M = normalize(357.52911 + 35999.05029 * T);
    const C = (1.914602 - 0.004817 * T) * Math.sin(M * D2R) + (0.019993 - 0.000101 * T) * Math.sin(2 * M * D2R);
    return normalize(L0 + C);
}

function getMoonPos(jd) {
    const T = (jd - 2451545.0) / 36525.0;
    const L = normalize(218.316 + 481267.881 * T);
    const M = normalize(134.963 + 477198.868 * T);
    const F = normalize(93.272 + 483202.017 * T);
    const D = normalize(297.850 + 445267.111 * T);
    const S = normalize(357.529 + 35999.05 * T); // Sun Mean Anomaly

    let long = L + 6.289 * Math.sin(M * D2R)
                 - 1.274 * Math.sin((M - 2 * D) * D2R)
                 + 0.658 * Math.sin(2 * D * D2R)
                 + 0.214 * Math.sin(2 * M * D2R)
                 - 0.186 * Math.sin(S * D2R);
    return normalize(long);
}

// Simplified Planets (Mean + Equation of Center)
function getPlanetPos(jd, name) {
    const T = (jd - 2451545.0) / 36525.0;
    let L = 0, M = 0, e = 0, a = 0; // Mean Long, Mean Anomaly, Eccentricity

    if (name === 'Mercury') { L = 252.25 + 149472.67 * T; M = 174.79 + 149472.67 * T; e = 0.2056; }
    if (name === 'Venus')   { L = 181.98 + 58517.81 * T;  M = 50.41 + 58517.81 * T;   e = 0.0068; }
    if (name === 'Mars')    { L = 355.43 + 19140.29 * T;  M = 19.37 + 19140.29 * T;   e = 0.0934; }
    if (name === 'Jupiter') { L = 34.35 + 3034.90 * T;    M = 20.02 + 3034.90 * T;    e = 0.0489; }
    if (name === 'Saturn')  { L = 50.08 + 1222.11 * T;    M = 317.02 + 1222.11 * T;   e = 0.0565; }
    
    L = normalize(L); M = normalize(M);
    // Equation of Center (Approx)
    let C = (2 * e - 0.25 * e * e * e) * Math.sin(M * D2R) + (1.25 * e * e) * Math.sin(2 * M * D2R);
    return normalize(L + C * R2D);
}

function getRahuKetu(jd) {
    const T = (jd - 2451545.0) / 36525.0;
    const node = normalize(125.04452 - 1934.136261 * T);
    return { rahu: node, ketu: normalize(node + 180) };
}

// --- 4. ASCENDANT CALCULATION ---
function getAscendant(jd, lat, lng, ayanamsa) {
    // 1. Calculate GMST (Greenwich Mean Sidereal Time)
    const T = (jd - 2451545.0) / 36525.0;
    let GMST = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T;
    GMST = normalize(GMST);

    // 2. Calculate LST (Local Sidereal Time)
    let LST = normalize(GMST + lng); // Add longitude for East

    // 3. Obliquity of Ecliptic
    const eps = 23.4392911 - 0.0130042 * T;
    
    // 4. Formula: tan(Asc) = cos(LST) / (-sin(LST)*cos(eps) - tan(lat)*sin(eps))
    const lstRad = LST * D2R;
    const epsRad = eps * D2R;
    const latRad = lat * D2R;

    const y = Math.cos(lstRad);
    const x = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
    
    let ascTropical = Math.atan2(y, x) * R2D;
    return normalize(normalize(ascTropical) - ayanamsa);
}

// --- 5. MAIN FUNCTION ---
window.calculateHoroscope = function(name, country, dateStr, timeStr, lat, lng) {
    try {
        const [y, m, d] = dateStr.split('-').map(Number);
        const [hr, min] = timeStr.split(':').map(Number);
        const latVal = parseFloat(lat);
        const lngVal = parseFloat(lng);

        // FORCE SRI LANKA TIMEZONE (+5.30)
        const tzOffset = 5.5; 
        
        // 1. Calculate Julian Day
        const jd = getJulianDay(y, m, d, hr, min, tzOffset);
        
        // 2. Ayanamsa
        const ayanamsa = getLahiriAyanamsa(jd);

        // 3. Calculate Ascendant
        const sidAsc = getAscendant(jd, latVal, lngVal, ayanamsa);

        let results = {
            meta: { 
                name, 
                datetime: `${dateStr} ${timeStr}`, 
                timezone: "UTC+5.30", 
                ayanamsa: ayanamsa.toFixed(2) 
            },
            planets: [],
            ascendant: createBodyData(sidAsc)
        };

        // 4. Calculate Planets
        const sunLon = normalize(getSunLong(jd) - ayanamsa);
        results.planets.push({ name: 'Sun', ...createBodyData(sunLon) });

        const moonLon = normalize(getMoonPos(jd) - ayanamsa);
        results.planets.push({ name: 'Moon', ...createBodyData(moonLon) });

        ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].forEach(p => {
            const lon = normalize(getPlanetPos(jd, p) - ayanamsa);
            results.planets.push({ name: p, ...createBodyData(lon) });
        });

        const nodes = getRahuKetu(jd);
        const rahuLon = normalize(nodes.rahu - ayanamsa);
        const ketuLon = normalize(nodes.ketu - ayanamsa);
        
        results.planets.push({ name: 'Rahu', ...createBodyData(rahuLon) });
        results.planets.push({ name: 'Ketu', ...createBodyData(ketuLon) });

        return results;

    } catch (e) {
        console.error(e);
        alert("Engine Error: " + e.message);
        return null;
    }
};

// Data Helpers
function createBodyData(deg) {
    const sign = Math.floor(deg / 30);
    return {
        sign: sign,
        signName: ZODIAC[sign],
        deg: getDMS(deg % 30),
        navamsa: getNavamsaSign(deg),
        nakshatra: getNakshatra(deg)
    };
}

function getNavamsaSign(deg) {
    const sign = Math.floor(deg / 30);
    const part = Math.floor((deg % 30) / 3.333333);
    const start = [0, 9, 6, 3][sign % 4]; 
    return (start + part) % 12;
}

function getNakshatra(deg) {
    const idx = Math.floor(deg / 13.333333);
    const pada = Math.floor((deg % 13.333333) / 3.333333) + 1;
    return { id: idx, name: NAKSHATRAS[idx] || "", pada };
}