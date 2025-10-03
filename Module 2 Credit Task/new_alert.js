const mqtt = require('mqtt');
const client = mqtt.connect("mqtt://broker.hivemq.com:1883");

const topic = "/forest/alert/news";

client.on('connect', () => {
    client.subscribe(topic);
    console.log("News Media Alert System Connected. Listening for breaking news...");
});

client.on('message', (topic, message) => {
    console.log(`BREAKING NEWS: ${message.toString()}`);
});
