const mqtt = require('mqtt');
const client = mqtt.connect("mqtt://broker.hivemq.com:1883");

const SENSOR_INTERVAL = 5000;

const sensors = [
    { id: 'smoke1', min: 10, max: 100 },
    { id: 'heat1', min: 20, max: 80 },
    { id: 'fire1', min: 0, max: 1 },
    { id: 'temp1', min: 25, max: 70 }
];

function getRandomValue(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

client.on('connect', () => {
    console.log("MQTT connected. Publishing sensor data...");

    setInterval(() => {
        sensors.forEach(sensor => {
            const value = getRandomValue(sensor.min, sensor.max);
            const topic = `/forest/sensor/${sensor.id}`;
            client.publish(topic, value.toString());
            console.log(`Published ${value} to ${topic}`);
        });
    }, SENSOR_INTERVAL);
});
