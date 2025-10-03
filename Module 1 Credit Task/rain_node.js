const net = require("net");

const host = "127.0.0.1";
const port = 6000;

const areas = [
    "Mallee", "Wimmera", "South West", "Northern Country",
    "North Central", "Central", "North East",
    "East Gippsland", "West and South Gippsland"
];

// Helper
function randRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Simulated rainfall logic
function getSeasonalRain(area) {
    const now = new Date();
    const month = now.getMonth(); // Jan=0, Dec=11

    const isWinter = (month >= 5 && month <= 7);   // June–Aug
    const isSpring = (month >= 8 && month <= 10);  // Sep–Nov
    const isAutumn = (month >= 2 && month <= 4);   // Mar–May

    let baseRain;

    // High-rain areas
    if (["Gippsland", "East Gippsland", "West and South Gippsland"].includes(area)) {
        if (isWinter || isSpring) baseRain = randRange(30, 100);
        else baseRain = randRange(10, 50);
    }
    // Dry inland
    else if (["Mallee", "Wimmera", "Northern Country"].includes(area)) {
        if (isWinter || isSpring) baseRain = randRange(10, 40);
        else baseRain = randRange(0, 20);
    }
    // Moderate
    else {
        baseRain = isWinter ? randRange(20, 70) : isSpring ? randRange(15, 60) : randRange(5, 30);
    }

    return baseRain;
}

const client = net.createConnection(port, host, () => {
    console.log("Connected to rain node");

    setInterval(() => {
        const area = areas[Math.floor(Math.random() * areas.length)];
        const rain = getSeasonalRain(area);
        client.write(`rain,${area},${rain}`);
    }, 2000);
});

// client.on("data", (data) => {
//     console.log(`Received: ${data}`);
// });
