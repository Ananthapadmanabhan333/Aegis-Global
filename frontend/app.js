// Aegis Global - Core Intelligence Frontend Dashboard

document.addEventListener('DOMContentLoaded', () => {

    // 1. Initialize Map (Leaflet)
    // Centered on Mumbai for our demo scenario by default
    const map = L.map('map', {
        zoomControl: false // Move it to custom place
    }).setView([19.0760, 72.8777], 11);

    L.control.zoom({
        position: 'bottomleft'
    }).addTo(map);

    // Stamen Toner Lite or Carto Dark Matter - Dark Theme Map
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    // API Config
    const API_URL = 'http://127.0.0.1:8000/api/v1';
    const API_KEY = 'DEMO_ENTERPRISE_KEY_2026';

    // UI Elements
    const dataStateParams = document.getElementById('data-state');
    const loadingParams = document.getElementById('loading-state');

    const uiRisk = document.getElementById('ui-overall-risk');
    const uiSeverity = document.getElementById('ui-severity');
    const uiFlood = document.getElementById('ui-flood-prob');
    const uiCyclone = document.getElementById('ui-cyclone-prob');
    const uiConf = document.getElementById('ui-confidence');
    const uiLatency = document.getElementById('ui-latency');

    let currentMarker = null;

    // 2. Fetch Deep Learning Risk Score from FastAPI
    async function fetchRiskScore(lat, lon) {
        // Show loaders
        dataStateParams.classList.add('hidden');
        loadingParams.classList.remove('hidden');

        try {
            const response = await fetch(`${API_URL}/risk-score?lat=${lat}&lon=${lon}`, {
                method: 'GET',
                headers: {
                    'X-Api-Key': API_KEY,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error("API Execution Failed");
            }

            const data = await response.json();
            updateDashboard(data);

        } catch (error) {
            console.error("Backend Error:", error);
            uiRisk.innerText = "ERR";
            uiSeverity.innerText = "FAILOVER";
        } finally {
            // Swap view
            loadingParams.classList.add('hidden');
            dataStateParams.classList.remove('hidden');
        }
    }

    // 3. Update the UI Metrics dynamically
    function updateDashboard(data) {
        uiRisk.innerText = data.overall_risk_score.toFixed(1);

        // Handle severity string styling
        uiSeverity.innerText = data.severity_level;
        uiSeverity.className = "metric-value"; // Reset classes
        if (data.severity_level === 'CRITICAL') uiSeverity.classList.add('indicator-critical');
        else if (data.severity_level === 'MODERATE') uiSeverity.classList.add('indicator-moderate');
        else uiSeverity.classList.add('indicator-low');

        uiFlood.innerText = data.flood_prob.toFixed(1) + "%";
        uiCyclone.innerText = data.cyclone_prob.toFixed(1) + "%";

        uiConf.innerText = data.confidence_index;
        uiLatency.innerText = data.calculation_latency_ms.toFixed(0);

        // Add a micro-animation blast to indicate real-time update
        const panel = document.getElementById('analytics-panel');
        panel.style.transform = 'scale(0.98)';
        setTimeout(() => { panel.style.transform = 'scale(1)'; }, 150);
    }

    // 4. Map Interactivity Layer
    map.on('click', function (e) {
        triggerInferenceForLocation(e.latlng.lat, e.latlng.lng);
    });

    // 5. Geocoding Search Layer
    const searchInput = document.getElementById('location-search');
    searchInput.addEventListener('keypress', async function (e) {
        if (e.key === 'Enter') {
            const query = searchInput.value.trim();
            if (!query) return;

            try {
                // Use OpenStreetMap Nominatim for free forward geocoding
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
                const data = await response.json();

                if (data && data.length > 0) {
                    const lat = parseFloat(data[0].lat);
                    const lon = parseFloat(data[0].lon);

                    // Fly to location
                    map.flyTo([lat, lon], 12, { animate: true, duration: 1.5 });

                    // Trigger custom risk deep learning logic
                    setTimeout(() => { triggerInferenceForLocation(lat, lon); }, 1500);
                } else {
                    alert("Location not found via geocoding.");
                }
            } catch (err) {
                console.error("Geocoding failed:", err);
            }
        }
    });

    // Subroutine to place pin and calculate risk
    function triggerInferenceForLocation(lat, lng) {
        // Wipe existing markers
        if (currentMarker) { map.removeLayer(currentMarker); }

        // Drop tactical pin
        const pulseIcon = L.divIcon({
            className: 'custom-div-icon',
            html: `
              <div style="background-color:var(--primary);width:16px;height:16px;border-radius:50%;box-shadow: 0 0 20px 10px rgba(59, 130, 246, 0.4);"></div>
              <div style="width:16px;height:16px;border-radius:50%;border:2px solid var(--primary);position:absolute;top:0;left:0;animation:pulse 2s infinite;"></div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        currentMarker = L.marker([lat, lng], { icon: pulseIcon }).addTo(map);

        // Run the Inference Pipeline!
        fetchRiskScore(lat, lng);
    }

    // Load initial empty state smoothly
    dataStateParams.classList.remove('hidden');

});
