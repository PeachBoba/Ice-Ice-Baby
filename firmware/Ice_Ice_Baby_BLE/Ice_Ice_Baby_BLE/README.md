
# Ice Ice Baby – Microcontroller Firmware

## Table of Contents

1. [Overview](#1-overview)
2. [Hardware Requirements](#2-hardware-requirements)
3. [Development Environment](#3-development-environment)
4. [Hardware Connections](#4-hardware-connections)
5. [Sensor Data Acquisition](#5-sensor-data-acquisition)
6. [Sensor Calibration](#6-sensor-calibration)
7. [Threshold Detection](#7-threshold-detection)
8. [Bluetooth Low Energy Communication](#8-bluetooth-low-energy-communication)
9. [Uploading the Firmware](#9-uploading-the-firmware)
10. [Current Limitations](#10-current-limitations)

## 1. Overview

The Ice Ice Baby firmware was developed using the Arduino IDE
and programmed onto a Seeed Studio XIAO ESP32-C3 microcontroller.

The microcontroller is responsible for:

- Receiving temperature and relative humidity measurements.
- Applying sensor calibration equations.
- Calculating an initial humidity baseline.
- Detecting threshold crossings.
- Transmitting measurements and alert statuses to the
  smartphone application via Bluetooth Low Energy (BLE).
- Processing monitoring start and stop commands.

For smartphone application development instructions, refer
to the [Application README](../../../README.md).

## 2. Hardware Requirements

| Component | Purpose |
| --- | --- |
| XIAO ESP32-C3 | Microcontroller and BLE communication |
| MAX30205 | Skin temperature measurement |
| DHT11 | Relative humidity measurement |
| USB-C cable | Microcontroller programming and testing |
| Connecting wires | Electrical connections between components |

## 3. Development Environment

### 3.1 Arduino IDE Setup

Download and install the Arduino IDE from:

https://www.arduino.cc/en/software

To configure the Arduino IDE for the ESP32-C3:

1. Open Arduino IDE.
2. Navigate to Settings or Preferences.
3. Add the following URL to Additional Boards Manager URLs:

```
https://espressif.github.io/arduino-esp32/package_esp32_index.json
```

4. Open the Boards Manager.
5. Search for ESP32.
6. Install the esp32 board package by Espressif Systems.
7. Select XIAO_ESP32C3 as the target board.
8. Connect the microcontroller using a USB-C cable.
9. Select the corresponding serial port under Tools > Port.

### 3.2 Required Libraries

The following libraries are used within the firmware:

| Library | Purpose |
| --- | --- |
| Wire.h | I2C communication with the MAX30205 |
| DHT.h | Communication with the DHT11 humidity sensor |
| BLEDevice.h | BLE initialization |
| BLEServer.h | Creation and management of the BLE server |
| BLEUtils.h | Supporting BLE functionality |
| BLE2902.h | Enables characteristic notification subscriptions |
| atomic | Safely shares control and connection states between callbacks and the main loop |

The BLE libraries are included within the ESP32 board package.

To install the DHT library:

1. Open the Arduino Library Manager.
2. Search for DHT sensor library by Adafruit.
3. Install the library and its required dependencies,
   including Adafruit Unified Sensor.

## 4. Hardware Connections

The MAX30205 communicates with the microcontroller through
the I2C communication protocol, while the DHT11 communicates
through a digital data pin.

### 4.1 Signal Connections

| Sensor | Sensor Pin | ESP32-C3 GPIO | Board Label
| --- | --- | --- | --- |
| MAX30205 | SDA | GPIO 6 | D4 |
| MAX30205 | SCL | GPIO 7 | D5 |
| DHT11 | DATA | GPIO 3 | D1 |

Both sensors must share a common ground with the
microcontroller and receive an appropriate supply voltage
according to their hardware specifications.

The GPIO assignments are defined as the following in the firmware.
If changes are made to the hardware structure, please make the corresponding
changes in the arduino firmware. 

```cpp
#define DHTPIN 3
#define DHTTYPE DHT11
#define MAX30205_ADDRESS 0x48
```

I2C communication and the DHT11 sensor are initialized
within the setup function.

```cpp
Wire.begin(6, 7);
dht.begin();
```

## 5. Sensor Data Acquisition

### 5.1 Temperature Measurement

The MAX30205 temperature sensor communicates through I2C
using the address 0x48.

The microcontroller requests two bytes from the temperature
register at address 0x00.

The received bytes are combined into a signed 16-bit integer
and converted into degrees Celsius.

```cpp
int16_t raw = ((uint16_t)highByte << 8) | lowByte;

float temperature = raw / 256.0;
```

The resulting temperature is corrected using the sensor
calibration equation.

### 5.2 Humidity Measurement

Relative humidity is acquired using the DHT sensor library.

```cpp
float humidity = dht.readHumidity();
```

The measured humidity is corrected using the corresponding
calibration equation and constrained to a range of 0–100%.

Sensor measurements are acquired approximately every two
seconds, with additional time required for sensor communication
and data processing.

### 5.3 Sensor Error Handling

Temperature and humidity measurements are checked for validity
before being processed.

If a sensor reading fails, the corresponding measurement
is assigned an error value of -30.

```cpp
const float SENSOR_ERROR = -30.0;
```

This value allows the smartphone application to distinguish
failed measurements from valid sensor readings.

## 6. Sensor Calibration

### 6.1 Linear Regression Calibration

Linear regression equations obtained during sensor calibration
are applied to the raw measurements to improve measurement
accuracy.

The calibration equations follow the general form:

Corrected Measurement = Slope × Raw Measurement + Intercept

| Sensor | Slope | Intercept |
| --- | --- | --- |
| Temperature | 0.8953 | 4.1589 |
| Relative Humidity | 0.943 | -0.834 |

The equations are implemented as follows:

```cpp
calibratedTemperature =
    (TEMP_SLOPE * temperature) + TEMP_INTERCEPT;

correctedHumidity =
    (HUMIDITY_SLOPE * humidity) + HUMIDITY_INTERCEPT;
```

These coefficients are specific to the calibrated prototype.
If the sensors are replaced, calibration should be repeated
and the corresponding coefficients updated.

### 6.2 Humidity Baseline Calibration

In addition to linear regression calibration, the device
establishes a humidity baseline during each new monitoring
session.

A six-minute calibration period allows the sensor to adjust
to its surrounding environment.

After six minutes, the first valid corrected humidity
measurement is assigned as the baseline.

The humidity threshold is established at five percentage
points above this baseline, with a maximum threshold of 100%.

```cpp
humidityBaseline = correctedHumidity;
humidityThreshold = humidityBaseline + HUMIDITY_INCREASE;
```

Threshold detection is enabled once the humidity baseline
has been established.

## 7. Threshold Detection

The microcontroller determines whether the corrected
measurements exceed the established thresholds.

### 7.1 Threshold Parameters

| Parameter | Value |
| --- | --- |
| Humidity baseline calibration period | 6 minutes |
| Humidity threshold | Baseline + 5% |
| Temperature threshold | 30°C |
| Required threshold duration | 60 seconds |
| Nominal sampling interval | 2 seconds |

### 7.2 Alert Logic

Two threshold warning conditions are implemented:

- Elevated humidity: Relative humidity remains at or above
  the established humidity threshold for at least 60 seconds.

- Combined warning: Both temperature and relative humidity
  remain at or above their respective thresholds for at
  least 60 seconds.

Separate timers are used to track the duration of each
condition.

The Arduino millis() function is used to calculate elapsed
time. If a threshold condition is no longer satisfied,
its corresponding timer is reset.

### 7.3 Alert Status

The alert status is transmitted to the smartphone
application as an integer.

| Alert Status | Description |
| --- | --- |
| 0 | No active threshold warning |
| 1 | Elevated humidity warning |
| 2 | Combined temperature and humidity warning |

The smartphone application uses this status to determine
when to display a notification.

## 8. Bluetooth Low Energy Communication

The ESP32-C3 operates as a BLE peripheral and advertises
under the device name IceIceBaby.

The smartphone operates as the BLE central device.

### 8.1 Services and Characteristics

The following UUIDs are used to establish communication
between the microcontroller and smartphone application.

| Identifier | UUID |
| --- | --- |
| Service | `7a100001-6b32-4c91-9e42-123456789abc` |
| Sensor Characteristic | `7a100002-6b32-4c91-9e42-123456789abc` |
| Control Characteristic | `7a100004-6b32-4c91-9e42-123456789abc` |

These identifiers must match the UUIDs defined within
the application's Bluetooth Context.

The sensor characteristic supports reading and notifications,
while the control characteristic supports reading and writing.

### 8.2 Data Transmission

Sensor measurements are formatted into a comma-separated
string using snprintf().

```cpp
snprintf(
    packet,
    sizeof(packet),
    "%.2f,%.1f,%d,%d",
    temperature,
    humidity,
    alertStatus,
    calibrated ? 1 : 0
);
```

Each transmitted packet contains four values:

```
temperature,humidity,alertStatus,calibrationComplete
```

Example:

```
32.57,65.2,1,1
```

Temperature is transmitted to two decimal places and relative
humidity is transmitted to one decimal place.

The calibration status is represented as 0 when calibration
is incomplete and 1 when calibration is complete.

When a smartphone is connected, the sensor characteristic
is updated and a BLE notification is sent.

```cpp
pCharacteristic->setValue(packet);

if (deviceConnected) {
    pCharacteristic->notify();
}
```

### 8.3 Monitoring Control

The control characteristic allows the smartphone application
to start and stop sensor monitoring.

| Command | Byte Value | Function |
| --- | --- | --- |
| STOP | 0 | Stops sensor acquisition and monitoring |
| START | 1 | Starts sensor acquisition and monitoring |

The microcontroller initially waits for a START command
before beginning sensor acquisition.

When monitoring transitions from stopped to active,
the calibration period, humidity baseline, and alert
timers are reset.

Sending START while monitoring is already active does
not restart calibration.

### 8.4 Bluetooth Reconnection

When the smartphone disconnects unexpectedly, the
microcontroller restarts BLE advertising.

```cpp
BLEDevice::startAdvertising();
```

This allows the smartphone application to locate and
reconnect to the wearable.

Monitoring continues during an unexpected disconnection
unless a STOP command is received or the device loses power.

Measurements acquired during the disconnected period
are not buffered for later transmission.

## 9. Uploading the Firmware

1. Open Ice_Ice_Baby_BLE.ino in Arduino IDE.
2. Connect the XIAO ESP32-C3 using a USB-C cable.
3. Verify that the correct board and serial port are selected.
4. Select Verify to compile the firmware.
5. Resolve any missing library or configuration errors.
6. Select Upload to program the microcontroller.
7. Open the Serial Monitor.
8. Set the baud rate to 115200.


## 10. Current Limitations

- Measurements acquired during Bluetooth disconnections
  are not stored for later transmission.
- Sensor calibration coefficients are specific to the
  calibrated prototype.
- Monitoring depends on the device remaining powered.

