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

// Wind logic based on area + season + time of day
function getWindSpeed(area) {
    const now = new Date();
    const month = now.getMonth();
    const hour = now.getHours();

    const isSpring = (month >= 8 && month <= 10);
    const isSummer = (month === 11 || month <= 1);

    let baseWind;

    // Coastal or plains = windier
    if (["South West", "East Gippsland", "West and South Gippsland"].includes(area)) {
        baseWind = randRange(30, 60);
    } else if (["Mallee", "Northern Country", "Wimmera"].includes(area)) {
        baseWind = randRange(15, 45);
    } else {
        baseWind = randRange(20, 50);
    }

    // Time of day boost (afternoon wind spikes)
    if (hour >= 14 && hour <= 20) baseWind += randRange(5, 10);

    // Seasonal adjustment
    if (isSpring || isSummer) baseWind += randRange(5, 15);

    return Math.min(baseWind, 100); // cap at 100
}

const client = net.createConnection(port, host, () => {
    console.log("Connected to wind node");

    setInterval(() => {
        const area = areas[Math.floor(Math.random() * areas.length)];
        const wind = getWindSpeed(area);
        client.write(`wind,${area},${wind}`);
    }, 2000);
});

// client.on("data", (data) => {
//     console.log(`Received: ${data}`);
// });
