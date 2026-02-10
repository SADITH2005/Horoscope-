(function() {
    const form = document.getElementById('horoscope-form');
    const citySearch = document.getElementById('city-search');
    const cityList = document.getElementById('city-list');
    const latInput = document.getElementById('selected-lat');
    const lngInput = document.getElementById('selected-lng');
    const inputSection = document.getElementById('input-section');
    const resultsSection = document.getElementById('results-section');

    // City Search
    if (citySearch && window.cities) {
        citySearch.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            cityList.innerHTML = '';
            if (term.length < 2) { cityList.classList.add('hidden'); return; }
            
            const matches = window.cities.filter(c => c.city.toLowerCase().includes(term));
            if (matches.length > 0) {
                cityList.classList.remove('hidden');
                matches.forEach(city => {
                    const li = document.createElement('li');
                    li.className = 'px-4 py-2 hover:bg-slate-700 cursor-pointer text-sm text-gray-200';
                    li.textContent = city.city;
                    li.onclick = () => {
                        citySearch.value = city.city;
                        latInput.value = city.lat;
                        lngInput.value = city.lng;
                        cityList.classList.add('hidden');
                    };
                    cityList.appendChild(li);
                });
            } else { cityList.classList.add('hidden'); }
        });
        document.addEventListener('click', (e) => {
            if (!citySearch.contains(e.target)) cityList.classList.add('hidden');
        });
    }

    // Form Submit
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const country = document.getElementById('country').value; // Get Country
            const date = document.getElementById('dob').value;
            const time = document.getElementById('tob').value;
            const lat = parseFloat(latInput.value) || 6.9271;
            const lng = parseFloat(lngInput.value) || 79.8612;

            if (window.calculateHoroscope) {
                // Correct Argument Order: Name, Country, Date, Time, Lat, Lng
                const results = window.calculateHoroscope(name, country, date, time, lat, lng);
                
                if (results) {
                    updateUI(results);
                    inputSection.classList.add('hidden');
                    resultsSection.classList.remove('hidden');
                }
            } else {
                alert("Engine not ready.");
            }
        });
    }

    function updateUI(data) {
        document.getElementById('res-name').textContent = data.meta.name;
        document.getElementById('res-datetime').textContent = data.meta.datetime;
        document.getElementById('res-timezone').textContent = data.meta.timezone;

        if (data.ascendant) {
            document.getElementById('res-lagna').textContent = `${data.ascendant.signName}`;
            document.getElementById('res-nakshatra').textContent = `${data.ascendant.nakshatra.name}`;
        }

        if (window.renderChart) {
            window.renderChart('rashi-chart', data, 'RASHI');
            window.renderChart('navamsa-chart', data, 'NAVAMSA');
        }

        const tbody = document.getElementById('planet-table-body');
        tbody.innerHTML = '';
        data.planets.forEach(p => {
            tbody.innerHTML += `
                <tr class="border-b border-slate-700/50 hover:bg-slate-700/20">
                    <td class="p-2 text-slate-200">${p.name}</td>
                    <td class="p-2 text-gold text-xs">${p.signName}</td>
                    <td class="p-2 text-right text-slate-400 font-mono text-xs">${p.deg.d}° ${p.deg.m}'</td>
                </tr>
            `;
        });
    }
})();