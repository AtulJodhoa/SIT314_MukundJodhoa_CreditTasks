const mqtt = require('mqtt');
const client = mqtt.connect("mqtt://broker.hivemq.com:1883");

const topic = "/forest/alert/social";

client.on('connect', () => {
    client.subscribe(topic);
    console.log("Social Media Alert System Connected. Posting alerts...");
});

client.on('message', (topic, message) => {
    console.log(`Social Media Post: ${message.toString()}`);
});
