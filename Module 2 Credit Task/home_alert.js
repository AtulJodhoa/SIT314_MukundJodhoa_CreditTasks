const mqtt = require('mqtt');
const client = mqtt.connect("mqtt://broker.hivemq.com:1883");

const topic = "/forest/alert/home";

client.on('connect', () => {
    client.subscribe(topic);
    console.log("Homeowner Alert System Connected. Waiting for alerts...");
});

client.on('message', (topic, message) => {
    console.log(`Homeowners Notified: ${message.toString()}`);
});
