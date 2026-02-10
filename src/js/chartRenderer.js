window.renderChart = function(containerId, chartData, chartType) {
    const container = document.getElementById(containerId);
    container.innerHTML = ''; 
    
    // කොටු 12 සෑදීම ( 1 සිට 12 දක්වා)
    const cells = {};
    for (let i = 1; i <= 12; i++) {
        const cell = document.createElement('div');
        // si-cell class එකට relative සහ flex එක්කලෙමු
        cell.className = `si-cell sign-${i} relative flex flex-col items-center justify-center p-1`;
        
        // රාශි අංකය (Sign Number) - දකුණු කෙලවරේ උඩින්
        cell.innerHTML = `<span class="absolute top-0 right-1 text-[9px] text-slate-400 font-mono opacity-50 select-none">${i}</span>`;
        
        // ග්‍රහයෝ දාන්න වෙනම Grid Container එකක් (2 Columns)
        const planetContainer = document.createElement('div');
        planetContainer.className = 'w-full h-full grid grid-cols-2 gap-x-1 gap-y-0.5 items-center justify-items-center content-center';
        planetContainer.id = `planets-${containerId}-${i}`;
        
        cell.appendChild(planetContainer);
        cells[i] = cell;
        container.appendChild(cell);
    }
    
    // මැද කොටස (Center Title) - ලග්නය හෝ නවාංශකය පෙන්වීමට
    const center = document.createElement('div');
    center.className = 'si-center flex flex-col items-center justify-center text-center z-10';
    
    let centerTitle = "රාශි චක්‍රය";
    let subTitle = "";
    let subTitleEng = "";

    // මැද කොටුවේ විස්තර
    if (chartType === 'RASHI') {
        centerTitle = "ලග්නය"; // සිංහලෙන්
        subTitle = getSinhalaSign(chartData.ascendant.sign);
        subTitleEng = chartData.ascendant.signName.split(' ')[0]; // English name extraction if needed
    } else {
        centerTitle = "නවාංශකය"; // සිංහලෙන්
        subTitle = getSinhalaSign(chartData.ascendant.navamsa);
    }

    center.innerHTML = `
        <div class="flex flex-col items-center justify-center">
             <h3 class="text-gold font-bold text-lg tracking-wide drop-shadow-md">${subTitle}</h3>
            <p class="text-slate-400 text-[10px] uppercase tracking-widest mt-0.5">${centerTitle}</p>
        </div>
    `;
    container.appendChild(center);
    
    // ග්‍රහයින්ගේ නම් සහ පාටවල් (සිංහලෙන්)
    const planets = [
        { key: 'Sun', label: 'රවි', color: 'text-orange-400' },
        { key: 'Moon', label: 'සඳු', color: 'text-white' },
        { key: 'Mars', label: 'කුජ', color: 'text-red-400' },
        { key: 'Mercury', label: 'බුධ', color: 'text-green-400' },
        { key: 'Jupiter', label: 'ගුරු', color: 'text-yellow-300' },
        { key: 'Venus', label: 'සිකුරු', color: 'text-pink-300' },
        { key: 'Saturn', label: 'ශනි', color: 'text-blue-300' },
        { key: 'Rahu', label: 'රාහු', color: 'text-gray-400' },
        { key: 'Ketu', label: 'කේතු', color: 'text-gray-400' }
    ];

    // ග්‍රහයෝ අදාල කොටු වලට දැමීම
    chartData.planets.forEach(p => {
        // RASHI ද NAVAMSA ද කියා බලා අදාල කොටුව තේරීම
        const signIndex = (chartType === 'RASHI') ? p.sign : p.navamsa;
        const boxNumber = signIndex + 1; // 1-12 range

        const pInfo = planets.find(x => x.key === p.name);
        const targetContainer = document.getElementById(`planets-${containerId}-${boxNumber}`);

        if (pInfo && targetContainer) {
            const span = document.createElement('span');
            // මෙතන text-size එක පොඩි කරා කොටුව ඇතුලේ ඉඩ මදි නොවෙන්න
            span.className = `${pInfo.color} font-bold text-[10px] leading-none whitespace-nowrap`; 
            span.textContent = pInfo.label;
            
            // Retrograde (වක්‍ර) නම් සලකුණක් (Optional)
            // if (p.isRetro) span.classList.add('underline', 'decoration-dotted');

            targetContainer.appendChild(span);
        }
    });

    // NOTE: "ල" අකුර පෙන්වන කෝඩ් එක මෙතනින් සම්පූර්ණයෙන්ම ඉවත් කළා.
};

// රාශි වල සිංහල නම්
function getSinhalaSign(index) {
    const signs = [
        'මේෂ', 'වෘෂභ', 'මිථුන', 'කටක', 
        'සිංහ', 'කන්‍යා', 'තුලා', 'වෘශ්චික', 
        'ධනු', 'මකර', 'කුම්භ', 'මීන'
    ];
    return signs[index] || '';
}