/*
 * Varsha Open-Hardware ESP32 Waterproof Ultrasonic Tank-Level Sensor (v1)
 * Hardware: ESP32 DevKitC + JSN-SR04T Waterproof Ultrasonic Sensor (5V) + LiFePO4 Battery
 *
 * Security: Never commit Wi-Fi passwords or ingest keys.
 * Create a local `secrets.h` defining:
 *   #define WIFI_SSID        "your-wifi"
 *   #define WIFI_PASSWORD    "your-pass"
 *   #define VARSHA_API_URL   "https://your-domain/api/v1/iot/ingest"
 *   #define VARSHA_DEVICE_ID "ESP32-VARSHA-001"
 *   #define VARSHA_INGEST_KEY "replace-with-device-token"
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include "secrets.h"

constexpr int PIN_TRIG = 5;
constexpr int PIN_ECHO = 18;
constexpr int PIN_BAT_ADC = 34;

constexpr float TANK_HEIGHT_CM = 200.0f;
constexpr float SENSOR_OFFSET_CM = 15.0f;
constexpr float TANK_CAPACITY_LITRES = 10000.0f;
constexpr uint64_t SLEEP_SECONDS = 900; // 15-minute deep sleep

float readMedianDistanceCm() {
  float samples[5];
  for (int i = 0; i < 5; i++) {
    digitalWrite(PIN_TRIG, LOW);
    delayMicroseconds(5);
    digitalWrite(PIN_TRIG, HIGH);
    delayMicroseconds(15);
    digitalWrite(PIN_TRIG, LOW);
    long durationUs = pulseIn(PIN_ECHO, HIGH, 35000);
    samples[i] = durationUs > 0 ? (durationUs * 0.0343f) / 2.0f : TANK_HEIGHT_CM + SENSOR_OFFSET_CM;
    delay(60);
  }
  // Simple insertion sort for 5-sample median
  for (int i = 1; i < 5; i++) {
    float key = samples[i];
    int j = i - 1;
    while (j >= 0 && samples[j] > key) {
      samples[j + 1] = samples[j];
      j--;
    }
    samples[j + 1] = key;
  }
  return samples[2];
}

int readBatteryMv() {
  int raw = analogRead(PIN_BAT_ADC);
  // 12-bit ADC (0..4095) with 2:1 voltage divider on 3.3V reference
  return static_cast<int>((raw / 4095.0f) * 3300.0f * 2.0f);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);

  float distanceCm = readMedianDistanceCm();
  int batteryMv = readBatteryMv();

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  unsigned long startMs = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startMs < 12000) {
    delay(250);
  }

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(VARSHA_API_URL);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-varsha-device-key", VARSHA_INGEST_KEY);

    String payload = "{";
    payload += "\"deviceUid\":\"" + String(VARSHA_DEVICE_ID) + "\",";
    payload += "\"sensorModel\":\"esp32_ultrasonic_v1\",";
    payload += "\"recordedAt\":\"2026-07-15T12:00:00Z\",";
    payload += "\"distanceCm\":" + String(distanceCm, 1) + ",";
    payload += "\"tankHeightCm\":" + String(TANK_HEIGHT_CM, 1) + ",";
    payload += "\"sensorOffsetCm\":" + String(SENSOR_OFFSET_CM, 1) + ",";
    payload += "\"tankCapacityLitres\":" + String(TANK_CAPACITY_LITRES, 0) + ",";
    payload += "\"batteryMv\":" + String(batteryMv) + ",";
    payload += "\"rssiDbm\":" + String(WiFi.RSSI());
    payload += "}";

    int status = http.POST(payload);
    Serial.printf("[Varsha IoT] POST %d | dist=%.1f cm | bat=%d mV\n", status, distanceCm, batteryMv);
    http.end();
  }

  esp_sleep_enable_timer_wakeup(SLEEP_SECONDS * 1000000ULL);
  esp_deep_sleep_start();
}

void loop() {}
