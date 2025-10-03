const net = require("net");

const host = "127.0.0.1";
const port = 6000;

const areas = [
    "Mallee", "Wimmera", "South West", "Northern Country",
    "North Central", "Central", "North East",
    "East Gippsland", "West and South Gippsland"
];

// Simulated user agents
const USERS = [
    { id: "user-1", favAreas: ["Mallee", "Wimmera"] },
    { id: "user-2", favAreas: ["East Gippsland", "Central"] },
    { id: "user-3", favAreas: ["South West", "North Central"] },
    { id: "user-4", favAreas: ["West and South Gippsland"] },
    { id: "user-5", favAreas: areas } // generalist
];

function pickArea(user) {
    const choices = Math.random() < 0.7 ? user.favAreas : areas;
    return choices[Math.floor(Math.random() * choices.length)];
}

function startUserClient(user, delay) {
    const client = net.createConnection(port, host, () => {
        console.log(`[${user.id}] Connected to request node`);

        setInterval(() => {
            const area = pickArea(user);
            const requestStr = `request,${area}`;
            console.log(`[${user.id}] Requesting weather for ${area}`);
            client.write(requestStr);
        }, delay);
    });

    client.on("data", (data) => {
        const str = data.toString().trim();
        console.log(`\n[${user.id}] Received:\n${str}`);
    });

    client.on("error", (err) => {
        console.log(`[${user.id}] Error: ${err.message}`);
    });

    client.on("close", () => {
        console.log(`[${user.id}] Connection closed`);
    });
}

// Launch all user clients with staggered delays
USERS.forEach((user, i) => {
    const delay = 3000 + i * 1000; // e.g., 3s, 4s, 5s, ...
    startUserClient(user, delay);
});
