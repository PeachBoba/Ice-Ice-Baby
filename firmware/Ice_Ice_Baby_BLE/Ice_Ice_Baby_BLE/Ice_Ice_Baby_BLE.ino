
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

#include <atomic>
#include <Wire.h>
#include <DHT.h>

#define DHTPIN 3
#define DHTTYPE DHT11

DHT dht(DHTPIN, DHTTYPE);

#define MAX30205_ADDRESS 0x48

// Humidity linear regression calibration
#define HUMIDITY_SLOPE 0.943
#define HUMIDITY_INTERCEPT -0.834

#define TEMP_SLOPE 0.8953
#define TEMP_INTERCEPT 4.1589

const float SENSOR_ERROR = -30.0;

const unsigned long CALIBRATION_TIME = 360000;
const unsigned long ALERT_TIME = 60000;

const float HUMIDITY_INCREASE = 5.0;
const float TEMP_THRESHOLD = 30;

unsigned long startTime = 0;
unsigned long humidityStartTime = 0;
unsigned long combinedStartTime = 0;

float humidityBaseline = 0;
float humidityThreshold = 0;

bool calibrationComplete = false;
bool smallAlertSent = false;
bool combinedAlertSent = false;

// Bluetooth configuration
#define DEVICE_NAME "IceIceBaby"

#define SERVICE_UUID \
 "7a100001-6b32-4c91-9e42-123456789abc"

#define CHARACTERISTIC_UUID \
 "7a100002-6b32-4c91-9e42-123456789abc"

BLEServer *pServer = nullptr;
BLECharacteristic *pCharacteristic = nullptr;
std::atomic<bool> deviceConnected{false};
#define CONTROL_UUID "7a100004-6b32-4c91-9e42-123456789abc"
BLECharacteristic *controlCharacteristic = nullptr;
std::atomic<bool> requestedMonitoring{false};
bool monitoring = false;
std::atomic<bool> appliedMonitoring{false};
class ControlCallbacks : public BLECharacteristicCallbacks {
 void onWrite(BLECharacteristic *c) override {
   auto v = c->getValue();
   if(v.length()==1 && (v[0]==0 || v[0]==1)) requestedMonitoring.store(v[0]==1);
 }
};
void applyMonitoringCommand() {
 bool requested = requestedMonitoring.load();
 if(requested != monitoring) {
   monitoring = requested;
   if(monitoring) {
     startTime=millis(); humidityStartTime=0; combinedStartTime=0;
     humidityBaseline=0; humidityThreshold=0;
     calibrationComplete=false; smallAlertSent=false; combinedAlertSent=false;
     Serial.println("Monitoring started; calibration restarted");
   } else Serial.println("Monitoring stopped");
 }
 appliedMonitoring.store(monitoring);
}
class ControlReadCallbacks : public ControlCallbacks {
 void onRead(BLECharacteristic *c) override {
   uint8_t state = appliedMonitoring.load() ? 1 : 0;
   c->setValue(&state,1);
 }
};


class ServerCallbacks : public BLEServerCallbacks {
 void onConnect(BLEServer* pServer) override {
   deviceConnected = true;
   Serial.println("Phone connected");
 }

 void onDisconnect(BLEServer* pServer) override {
   deviceConnected = false;
   Serial.println("Phone disconnected");

   BLEDevice::startAdvertising();
   Serial.println("Advertising restarted");
 }
};

void initializeBLE() {
 BLEDevice::init(DEVICE_NAME);

 pServer = BLEDevice::createServer();
 pServer->setCallbacks(new ServerCallbacks());

 BLEService *pService =
   pServer->createService(SERVICE_UUID);

 pCharacteristic = pService->createCharacteristic(
   CHARACTERISTIC_UUID,
   BLECharacteristic::PROPERTY_READ |
   BLECharacteristic::PROPERTY_NOTIFY
 );

 pCharacteristic->addDescriptor(new BLE2902());

 //pCharacteristic->setValue("32.50,65.2,0,1");
 pCharacteristic->setValue("-30.00,-30.0,0,0");

 controlCharacteristic = pService->createCharacteristic(
   CONTROL_UUID, BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_WRITE
 );
 controlCharacteristic->setCallbacks(new ControlReadCallbacks());
 uint8_t initialState = 0;
 controlCharacteristic->setValue(&initialState, 1);

 pService->start();

 BLEAdvertising *pAdvertising =
   BLEDevice::getAdvertising();

 pAdvertising->addServiceUUID(SERVICE_UUID);
 pAdvertising->setScanResponse(true);

 BLEDevice::startAdvertising();

 Serial.println("BLE initialized!");
 Serial.println("Advertising as IceIceBaby");
}

void sendSensorData(
 float temperature,
 float humidity,
 int alertStatus,
 bool calibrated
) {
 char packet[32];

 snprintf(
   packet,
   sizeof(packet),
   "%.2f,%.1f,%d,%d",
   temperature,
   humidity,
   alertStatus,
   calibrated ? 1 : 0
 );

 pCharacteristic->setValue(packet);

 if (deviceConnected) {
   pCharacteristic->notify();

   Serial.print("BLE transmitted: ");
   Serial.println(packet);
 }
}

void setup() {
 Serial.begin(115200);
 delay(5000);

 Serial.println("Starting device...");

 Wire.begin(6, 7);
 dht.begin();

 Serial.println("Starting BLE...");
 initializeBLE();
 Serial.println("Finished BLE setup");

 // Wait for the phone to send START.

}

void loop() {
 applyMonitoringCommand();
 if (!monitoring) {
   delay(10);
   return;
 }


 int alertStatus = 0;
 float calibratedTemperature = SENSOR_ERROR;
 float correctedHumidity = SENSOR_ERROR;
 bool temperatureValid = false;
 bool humidityValid = false;

 // Read MAX30205 temperature sensor
 Wire.beginTransmission(MAX30205_ADDRESS);
 Wire.write(0x00);

 if (Wire.endTransmission(false) == 0 &&
     Wire.requestFrom(MAX30205_ADDRESS, 2) == 2) {

   byte highByte = Wire.read();
   byte lowByte = Wire.read();

   int16_t raw = ((uint16_t)highByte << 8) | lowByte;

   // Convert raw sensor reading to Celsius
   float temperature = raw / 256.0;

   // Apply linear regression calibration
   calibratedTemperature =
     (TEMP_SLOPE * temperature) + TEMP_INTERCEPT;

   temperatureValid = true;
 }

   // Display temperature
   Serial.print("Calibrated Temperature: ");

   if (temperatureValid) {
     Serial.print(calibratedTemperature, 2);
     Serial.println(" C");
   } else {
     Serial.println("Reading failed");
   }
   
 // Read DHT11 humidity
 float humidity = dht.readHumidity();
 //float humidity = NAN;
  humidityValid = !isnan(humidity);
 if (humidityValid) {
     correctedHumidity =
     (HUMIDITY_SLOPE * humidity) + HUMIDITY_INTERCEPT;

   if (correctedHumidity < 0) {
     correctedHumidity = 0;
   }

   if (correctedHumidity > 100) {
     correctedHumidity = 100;
   }

   // Display humidity
   Serial.print("Calibrated Humidity: ");
   Serial.print(correctedHumidity, 1);
   Serial.println(" %");

   unsigned long elapsedTime = millis() - startTime;

   // Establish humidity baseline after 6 minutes
   if (!calibrationComplete &&
       elapsedTime >= CALIBRATION_TIME) {

     humidityBaseline = correctedHumidity;
     humidityThreshold = humidityBaseline + HUMIDITY_INCREASE;

     if (humidityThreshold > 100) {
       humidityThreshold = 100;
     }

     calibrationComplete = true;

     Serial.println("Humidity baseline established!");
     Serial.print("Humidity Baseline: ");
     Serial.println(humidityBaseline);
     Serial.print("Humidity Threshold: ");
     Serial.println(humidityThreshold);
   }

   if (calibrationComplete) {

     bool humidityHigh =
       correctedHumidity >= humidityThreshold;

     bool temperatureHigh =
       temperatureValid &&
       calibratedTemperature >= TEMP_THRESHOLD;

     // Humidity-only alert timer
     if (humidityHigh) {

       if (humidityStartTime == 0) {
         humidityStartTime = millis();
       }

     } else {
       humidityStartTime = 0;
       smallAlertSent = false;
     }

     // Combined humidity and temperature alert timer
     if (humidityHigh && temperatureHigh) {

       if (combinedStartTime == 0) {
         combinedStartTime = millis();
       }

     } else {
       combinedStartTime = 0;
       combinedAlertSent = false;
     }

     // Combined alert after 60 seconds
     if (combinedStartTime != 0 &&
         millis() - combinedStartTime >= ALERT_TIME &&
         !combinedAlertSent) {

       Serial.println("!!! COMBINED ALERT !!!");

       combinedAlertSent = true;
       smallAlertSent = true;
     }

     // Humidity-only alert after 60 seconds
     if (humidityStartTime != 0 &&
         millis() - humidityStartTime >= ALERT_TIME &&
         !smallAlertSent &&
         !combinedAlertSent) {

       Serial.println("!!! SMALL ALERT !!!");

       smallAlertSent = true;
     }

     if (combinedAlertSent && humidityHigh && temperatureHigh) {
       alertStatus = 2;
     } else if (smallAlertSent && humidityHigh) {
       alertStatus = 1;
     }

   } else {

     Serial.print("Time until humidity baseline: ");
     Serial.print(
       (CALIBRATION_TIME - elapsedTime) / 1000
     );
     Serial.println(" seconds");
   }

  //  // Transmit calibrated sensor readings
  //  if (temperatureValid) {
  //    sendSensorData(
  //      calibratedTemperature,
  //      correctedHumidity,
  //      alertStatus,
  //      calibrationComplete
  //    );
  //  }

 } else {

  Serial.println("Humidity reading failed");

  humidityStartTime = 0;
  combinedStartTime = 0;
  smallAlertSent = false;
  combinedAlertSent = false;
}

// Transmit readings regardless of sensor validity, unless STOP was requested.
applyMonitoringCommand();
if (monitoring) sendSensorData(
  temperatureValid ? calibratedTemperature : SENSOR_ERROR,
  humidityValid ? correctedHumidity : SENSOR_ERROR,
  alertStatus,
  calibrationComplete
);

Serial.println("------------------------");

// Remain responsive to START/STOP during the sampling interval.
unsigned long waitStart = millis();
while (millis() - waitStart < 2000) {
  applyMonitoringCommand();
  if (!monitoring) break;
  delay(10);
}
}



