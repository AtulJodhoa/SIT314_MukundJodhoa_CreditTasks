const mqtt = require('mqtt');
const client = mqtt.connect("mqtt://broker.hivemq.com:1883");

const topic = "/forest/alert/firedept";

client.on('connect', () => {
    client.subscribe(topic);
    console.log("Fire Department Alert System Connected. Standing by...");
});

client.on('message', (topic, message) => {
    console.log(`Fire Department Notified: ${message.toString()}`);
});
