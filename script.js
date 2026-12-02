
const statusEl = document.getElementById("status");
const locateBtn = document.getElementById("locateBtn");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");

const placeName = document.getElementById("placeName");
const latitude = document.getElementById("latitude");
const longitude = document.getElementById("longitude");

// ===================================
// 1. CREATE MAP
// ===================================

const map = L.map("map", {
    zoomControl: false
}).setView([30.3753, 69.3451], 5);

L.control.zoom({
    position: "bottomleft"
}).addTo(map);

// ===================================
// 2. LOAD MAP TILES
// ===================================

L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }
).addTo(map);

// ===================================
// 3. CREATE MARKER
// ===================================

let currentMarker = null;

function addMarker(lat, lon, name) {

    if (currentMarker) {
        map.removeLayer(currentMarker);
    }

    currentMarker = L.marker([lat, lon]).addTo(map);

    currentMarker.bindPopup(
        `<b>${escapeHTML(name)}</b>`
    ).openPopup();

    map.setView([lat, lon], 13);

    updateInformation(lat, lon, name);
}

// ===================================
// 4. UPDATE LOCATION INFORMATION
// ===================================

function updateInformation(lat, lon, name) {

    placeName.textContent = name;

    latitude.textContent = lat.toFixed(5);

    longitude.textContent = lon.toFixed(5);
}

// ===================================
// 5. SEARCH LOCATION
// ===================================

async function searchLocation() {

    const city = searchInput.value.trim();

    if (!city) {
        statusEl.textContent = "Please enter a location";
        return;
    }

    statusEl.textContent = "Searching...";

    try {

        const url =
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(city)}`;

        const response = await fetch(url, {
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error("Search service unavailable");
        }

        const data = await response.json();

        if (data.length === 0) {
            statusEl.textContent = "Location not found";
            return;
        }

        const result = data[0];

        const lat = Number(result.lat);
        const lon = Number(result.lon);

        addMarker(lat, lon, result.display_name);

        statusEl.textContent = "Location found successfully";

    } catch (error) {

        statusEl.textContent = error.message;
        console.error(error);

    }
}

// ===================================
// 6. SEARCH BUTTON
// ===================================

searchBtn.addEventListener("click", searchLocation);

// ===================================
// 7. ENTER KEY SEARCH
// ===================================

searchInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchLocation();
    }

});

// ===================================
// 8. GET CURRENT LOCATION
// ===================================

function getUserLocation() {

    if (!navigator.geolocation) {

        statusEl.textContent =
        "Geolocation is not supported";

        return;
    }

    statusEl.textContent = "Getting your location...";

    locateBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(

        function(position) {

            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            addMarker(lat, lon, "Your Current Location");

            statusEl.textContent = "Your location found";

            locateBtn.disabled = false;

        },

        function(error) {

            const messages = {
                1: "Location permission denied",
                2: "Location unavailable",
                3: "Location request timed out"
            };

            statusEl.textContent =
            messages[error.code] || "Unable to get location";

            locateBtn.disabled = false;

        },

        {
            enableHighAccuracy: true,
            timeout: 10000
        }

    );
}

// ===================================
// 9. LOCATION BUTTON
// ===================================

locateBtn.addEventListener(
    "click",
    getUserLocation
);

// ===================================
// 10. CLICK ANYWHERE ON MAP
// ===================================

map.on("click", function(event) {

    const lat = event.latlng.lat;
    const lon = event.latlng.lng;

    addMarker(lat, lon, "Selected Map Location");

    statusEl.textContent = "Map location selected";

});

// ===================================
// 11. HTML ESCAPING
// ===================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(char) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];

    });
}
