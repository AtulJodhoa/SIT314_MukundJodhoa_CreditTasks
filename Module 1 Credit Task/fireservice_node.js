const net = require("net");

const host = "127.0.0.1";
const port = 6000;

const warningLevels = ["No rating", "Moderate", "High", "Extreme", "Catastrophic"];

const areas = [
    "Mallee", "Wimmera", "South West", "Northern Country",
    "North Central", "Central", "North East",
    "East Gippsland", "West and South Gippsland"
];

// Helper
function randRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getSyntheticConditions(area) {
    // Use same logic as other nodes to simulate consistency
    const now = new Date();
    const month = now.getMonth();
    const hour = now.getHours();

    // --- Temperature ---
    let temp;
    if (["Mallee", "Northern Country"].includes(area)) {
        temp = (month >= 11 || month <= 1) ? randRange(35, 42) : randRange(15, 30);
    } else {
        temp = randRange(10, 35);
    }

    // --- Rainfall ---
    let rain;
    if (["Gippsland", "East Gippsland"].includes(area)) {
        rain = randRange(20, 100);
    } else {
        rain = randRange(0, 50);
    }

    // --- Wind ---
    let wind = randRange(10, 70);
    if (hour >= 14 && hour <= 20) wind += randRange(5, 10);

    return { temp, rain, wind };
}

// Compute fire danger rating
function getFireRating(temp, rain, wind) {
    let score = 0;

    if (temp > 38) score += 2;
    if (rain < 10) score += 2;
    if (wind > 60) score += 2;

    if (score >= 5) return "Catastrophic";
    if (score >= 4) return "Extreme";
    if (score >= 3) return "High";
    if (score >= 2) return "Moderate";
    return "No rating";
}

const client = net.createConnection(port, host, () => {
    console.log("Connected to fire node");

    setInterval(() => {
        const area = areas[Math.floor(Math.random() * areas.length)];
        const { temp, rain, wind } = getSyntheticConditions(area);
        const level = getFireRating(temp, rain, wind);
        client.write(`fire,${area},${level}`);
    }, 2000);
});

// client.on("data", (data) => {
//     console.log(`Received: ${data}`);
// });
