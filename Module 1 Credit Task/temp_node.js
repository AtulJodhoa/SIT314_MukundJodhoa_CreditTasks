const net = require("net");

const host = "127.0.0.1";
const port = 6000;

// Simulate 5 temp sensors per area
const areas = [
    "Mallee", "Wimmera", "South West", "Northern Country",
    "North Central", "Central", "North East",
    "East Gippsland", "West and South Gippsland"
];

// Simplified random helper
function randRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getSeasonalTemp(area) {
    const now = new Date();
    const month = now.getMonth(); 
    const hour = now.getHours();

    const isSummer = (month >= 11 || month <= 1);  // Dec–Feb
    const isWinter = (month >= 5 && month <= 7);   // Jun–Aug

    let baseTemp;

    // Area influence
    if (["Mallee", "Northern Country", "North Central"].includes(area)) {
        baseTemp = isSummer ? randRange(32, 42) : isWinter ? randRange(10, 18) : randRange(20, 30);
    } else if (["East Gippsland", "West and South Gippsland", "South West"].includes(area)) {
        baseTemp = isSummer ? randRange(25, 35) : isWinter ? randRange(6, 14) : randRange(15, 25);
    } else {
        baseTemp = isSummer ? randRange(28, 38) : isWinter ? randRange(8, 16) : randRange(18, 28);
    }

    // Simulate day/night dip
    if (hour < 6 || hour > 20) baseTemp -= randRange(3, 6);

    return baseTemp;
}

const client = net.createConnection(port, host, () => {
    console.log("Connected to temperature node");

    setInterval(() => {
        const area = areas[Math.floor(Math.random() * areas.length)];
        const temp = getSeasonalTemp(area);
        client.write(`temp,${area},${temp}`);
    }, 2000);
});

// client.on("data", (data) => {
//     console.log(`Received: ${data}`);
// });
