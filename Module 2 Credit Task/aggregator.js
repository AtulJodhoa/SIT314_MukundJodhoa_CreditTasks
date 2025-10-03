const mqtt = require('mqtt');
const client = mqtt.connect("mqtt://broker.hivemq.com:1883");

const SENSOR_TOPICS = {
    smoke: '/forest/sensor/smoke1',
    heat: '/forest/sensor/heat1',
    fire: '/forest/sensor/fire1',
    temp: '/forest/sensor/temp1'
};

const ALERT_TOPICS = {
    home: '/forest/alert/home',
    firedept: '/forest/alert/firedept',
    news: '/forest/alert/news',
    social: '/forest/alert/social'
};

// Latest sensor values
let readings = {
    smoke: 0,
    heat: 0,
    fire: 0,
    temp: 0
};

// Thresholds for triggering alerts
const THRESHOLDS = {
    smoke: 60,
    heat: 60,
    fire: 1,
    temp: 50
};

// Alert logic: must meet at least 3 out of 4 criteria
function shouldTriggerAlert() {
    let score = 0;
    if (readings.smoke >= THRESHOLDS.smoke) score++;
    if (readings.heat >= THRESHOLDS.heat) score++;
    if (readings.fire >= THRESHOLDS.fire) score++;
    if (readings.temp >= THRESHOLDS.temp) score++;
    return score >= 3;
}

client.on('connect', () => {
    console.log("Aggregator connected to MQTT broker.");

    // Subscribe to all sensor topics
    Object.values(SENSOR_TOPICS).forEach(topic => {
        client.subscribe(topic);
        console.log(`Subscribed to ${topic}`);
    });
});

client.on('message', (topic, message) => {
    const value = parseInt(message.toString());

    // Update sensor readings
    for (let [key, sensorTopic] of Object.entries(SENSOR_TOPICS)) {
        if (topic === sensorTopic) {
            readings[key] = value;
            break;
        }
    }

    // Debug log
    console.log("Current Readings:", readings);

    // Check alert condition
    if (shouldTriggerAlert()) {
        const alertMsg = `FIRE ALERT: Sensor Readings - ${JSON.stringify(readings)}`;
        for (let [group, alertTopic] of Object.entries(ALERT_TOPICS)) {
            client.publish(alertTopic, alertMsg);
            console.log(`Alert sent to ${group}: ${alertMsg}`);
        }
    }
});
