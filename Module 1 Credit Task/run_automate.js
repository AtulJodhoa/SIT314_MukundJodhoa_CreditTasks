const { spawn } = require("child_process");

function run(name, file) {
    const proc = spawn("node", [file]);

    proc.stdout.on("data", (data) => {
        process.stdout.write(`[${name}] ${data.toString()}`);
    });

    proc.stderr.on("data", (data) => {
        process.stderr.write(`[${name} ERROR] ${data.toString()}`);
    });

    proc.on("exit", (code) => {
        console.log(`[${name}] exited with code ${code}`);
    });
}

console.log("Launching server...");
const serverProc = spawn("node", ["server.js"]);

serverProc.stdout.on("data", (data) => {
    const msg = data.toString();
    process.stdout.write(`[SERVER] ${msg}`);

    if (msg.includes("TCP socket server is running")) {
        // Spawn multiple sensor nodes (5 of each)
        for (let i = 0; i < 5; i++) {
            run(`TEMP_${i + 1}`, "temp_node.js");
            run(`RAIN_${i + 1}`, "rain_node.js");
            run(`WIND_${i + 1}`, "wind_node.js");
            run(`FIRE_${i + 1}`, "fireservice_node.js");
        }

        // Single multi-user warning requester
        run("USERS", "warning_req.js");
    }
});

serverProc.stderr.on("data", (data) => {
    process.stderr.write(`[SERVER ERROR] ${data.toString()}`);
});
