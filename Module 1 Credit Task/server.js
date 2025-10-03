const net = require("net");
const port = 6000;

// We will use a key-value data structure to keep track of sensor values per area
let tempReadings = {};
let rainReadings = {};
let windReadings = {};
let fireRatings = {};

const areas = [
    "Mallee", "Wimmera", "South West", "Northern Country",
    "North Central", "Central", "North East",
    "East Gippsland", "West and South Gippsland"
];

const server = net.createServer((socket) => {
    console.log("Client connected");

    socket.on("data", (data) => {
        const strData = data.toString().trim();
        const parts = strData.split(",");
        const name = parts[0];
        const area = parts[1];
        let result;

        switch (name) {
            case "temp":
                tempReadings[area] = parseFloat(parts[2]);
                result = `Temperature updated for ${area}`;
                break;
            case "rain":
                rainReadings[area] = parseFloat(parts[2]);
                result = `Rainfall updated for ${area}`;
                break;
            case "wind":
                windReadings[area] = parseFloat(parts[2]);
                result = `Wind speed updated for ${area}`;
                break;
            case "fire":
                fireRatings[area] = parts[2];
                result = `Fire danger updated for ${area}`;
                break;
            case "request":
                const t = tempReadings[area] ?? "No data";
                const r = rainReadings[area] ?? "No data";
                const w = windReadings[area] ?? "No data";
                const f = fireRatings[area] ?? "Unknown";

                const fireDangerLevels = ["High", "Extreme", "Catastrophic"];
                const isFireCritical = fireDangerLevels.includes(f);
                const isWeatherCritical = typeof t === 'number' && typeof r === 'number' && typeof w === 'number'
                    ? t > 20 && r < 50 && w > 30
                    : false;

                const status = isFireCritical || isWeatherCritical
                    ? "Weather Warning"
                    : "All Clear";

                result = `
--- Weather Report for ${area} ---
Temperature:   ${t}°C
Rainfall:      ${r}mm
Wind Speed:    ${w}km/h
Fire Danger:   ${f}
Status:        ${status}
----------------------------------`;
                break;
            default:
                result = "Invalid input";
        }

        socket.write(result.toString());
    });

    socket.on("end", () => {
        console.log("Client disconnected");
    });

    socket.on("error", (error) => {
        console.log(`Socket Error: ${error.message}`);
    });
});

server.listen(port, () => {
    console.log(`TCP socket server is running on port: ${port}`);
});

// Aggregated report every 15 seconds
setInterval(() => {
    console.log("\n========== Aggregated Weather Summary (Every 15 Seconds) ==========");

    areas.forEach((area) => {
        const t = tempReadings[area] ?? "No Data";
        const r = rainReadings[area] ?? "No Data";
        const w = windReadings[area] ?? "No Data";
        const f = fireRatings[area] ?? "Unknown";

        const fireDangerLevels = ["High", "Extreme", "Catastrophic"];
        const isFireCritical = fireDangerLevels.includes(f);
        const isWeatherCritical = typeof t === 'number' && typeof r === 'number' && typeof w === 'number'
            ? t > 20 && r < 50 && w > 30
            : false;

        const status = isFireCritical || isWeatherCritical
            ? "Weather Warning"
            : "All Clear";

        console.log(`
Area:           ${area}
Temperature:    ${t}°C
Rainfall:       ${r}mm
Wind Speed:     ${w}km/h
Fire Danger:    ${f}
Status:         ${status}
--------------------------------------------------------`);
    });

    console.log("==================================================================\n");
}, 15000);
