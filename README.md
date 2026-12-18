# Ice Ice Baby

This is a smartphone application, developed using React Native and Expo, to accompany the
Ice Ice Baby device. Ice Ice Baby, is a wearable monitor for temperature and sweating in 
infants to prevent conditions like heat rash. This application communicates with the 
ESP32-C3 microcontroller in the device via Bluetooth Low Energy. 

The application has four primary functions:

- Display real-time temperature and humidity measurements.
- Establish and maintain a Bluetooth connection with the device.
- Store and visualize historical sensor measurements.
- Alert parents during disconnection or a threshold being surpassed.

For microcontroller programming and hardware assembly instructions, 
please look to the [Firmware Documentation](firmware/Ice_Ice_Baby_BLE/Ice_Ice_Baby_BLE/README.md).

## Table of Contents

- [Project Overview](#ice-ice-baby)
- [1. Development Environment](#1-development-environment)
- [2. Application Setup](#2-application-setup)
- [3. Repository Structure](#3-repo-structure)
- [4. User Interface Development](#4-user-interface)
- [5. Custom Components](#5-custom-components)
- [6. Bluetooth Communication](#6-bluetooth-communication)
- [7. SQLite Database](#7-sqlite-database)
- [8. Notifications](#8-notifications)
- [9. Building and Running the Application](#9-building-and-running-the-application)
- [10. Current Limitations](#10-current-limitations)

## 1. Development Environment
The following software is required to develop and run the application:
| Software | Purpose | Where to find it |
| --- | --- | --- |
| Node.js | JavaScript runtime environment | [Node.js](https://nodejs.org/) |
| npm | Installation and management of software dependencies | Included with Node.js |
| Visual Studio Code | Source code development and editing | [VS Code](https://code.visualstudio.com/) |
| Expo | React Native development and build framework | [Expo](https://expo.dev/) |
| Git | Version control and repository management | [Git](https://git-scm.com/) |
| Xcode | Native iOS application compilation and deployment | Mac App Store |

The application was developed using TypeScript, React Native, and Expo.

### Installing Xcode Note 

Xcode is only needed for development with an iphone. This is required to compile the
application and run on a physical iPhone.

Live readings and bluetooth connectivity cannot be simulated in ExpoGo, as they are
not currently support. A Expo Development build is need to test and run the full 
capabilities of the application

## 2. Application Setup

### 2.1 Running the Existing Application

To reproduce the completed application, clone the project repository:

```bash
git clone <repository-url>
cd ice-ice-baby
npm install
```

The npm install command installs the dependencies specified in the 
project's package.json file.

### 2.2 Creating a New React Native Project

To recreate the application from scratch, open a terminal and enter:

```bash
npx create-expo-app@latest ice-ice-baby
```

Navigate into the newly created project:

```bash
cd ice-ice-baby
```

The default Expo template provides a foundation for developing 
a React Native application using TypeScript and Expo Router.

Open the project in Visual Studio Code:

```bash
code .
```

Expo Router uses file-based navigation, meaning that application 
screens and navigation routes are determined by the organization 
of files within the application directory.

### 2.3 Installing Required Dependencies

The following libraries are used to implement the primary 
functionalities of the application:

| Library | Purpose |
| --- | --- |
| react-native-svg | Custom temperature gauge and sensor charts |
| react-native-ble-plx | Bluetooth Low Energy communication |
| expo-sqlite | Persistent local data storage |
| expo-notifications | Local smartphone notifications |
| expo-dev-client | Native development builds |
| base64-js | Decoding incoming Bluetooth characteristic values |

Install the libraries using the following terminal commands:

```bash
npx expo install react-native-svg
npx expo install react-native-ble-plx
npx expo install expo-sqlite
npx expo install expo-notifications
npx expo install expo-dev-client
npm install base64-js
```

### 2.4 User Interface Styling

The application uses standard React Native components and the 
built-in StyleSheet API for interface development. StyleSheet 
was selected due to its ease of implementation and accessibility.


## 3. Repo Structure

The application is organized into separate directories for modularity
and the seperation of responsibilities.

### Directory Descriptions

| Directory | Description |
| --- | --- |
| assets/ | Contains application images, logos, icons, and other static resources. |
| firmware/ | Contains the Arduino firmware used to program the ESP32-C3 microcontroller. |
| src/app/ | Contains application screens and navigation configuration. |
| src/app/(tabs)/ | Contains the three primary application screens: Home, Devices, and Activity. |
| src/components/ | Contains reusable interface components, including the temperature gauge and sensor charts. |
| src/constants/ | Contains shared constants and application theme definitions. |
| src/context/ | Manages shared application state, Bluetooth connectivity, and user settings. |
| src/data/ | Contains mock sensor readings and data processing utility functions. |
| src/database/ | Contains functions for initializing, writing to, and retrieving measurements from SQLite. |
| src/hooks/ | Contains reusable React hooks. |
| src/services/ | Contains supporting services, including notification functionality. |
| docs/images/ | Contains images and screenshots used in the project documentation. |

### Mock Data

During the initial stages of application development, Bluetooth 
communication was not implemented. The mockReadings.ts file was 
created to aid in the development of the activity page, spacing,
and design of components.

Mock readings were replaced after the implementation of Bluetooth
connectivity.

### Configuration Files (already implemented when you create an Expo project)

These files are not touched except for package.json, in order to add new 
dependencies such as notifications. 

- **package.json:** Defines the application's dependencies and scripts.
- **package-lock.json:** Records the installed dependency versions.
- **app.json:** Defines Expo configuration and settings
- **tsconfig.json:** Defines TypeScript compiler configuration.


## 4. User Interface Development

The application was divided into three primary screens: Home, Devices,
and Activity. Additionally there is a Settings screen and Readings
History screen.

### 4.1 Tab Navigation

To establish bottom tab navigation, create a `(tabs)` directory
inside the `src/app` directory. The `_layout.tsx` file inside this
directory defines the tab navigation structure.

Each primary screen is implemented as a separate component and 
registered in the tab layout.

The three primary tabs are:

- **Home:** Displays current sensor measurements and monitoring status.
- **Devices:** Manages Bluetooth scanning, connection, and disconnection.
- **Activity:** Displays historical temperature and humidity trends.

```tsx
import { Tabs } from "expo-router";

export default function TabLayout() {
    return (
        <Tabs>
            <Tabs.Screen
                name="index"
                options={{ title: "Home" }}
            />
            <Tabs.Screen
                name="devices"
                options={{ title: "Devices" }}
            />
            <Tabs.Screen
                name="activity"
                options={{ title: "Activity" }}
            />
        </Tabs>
    );
}
```

### 4.2 React Native Components and Styling

The primary React Native components used throughout the application include:

| Component | Purpose |
| --- | --- |
| View | Groups and organizes interface elements. |
| Text | Displays labels, measurements, and instructions. |
| Pressable | Creates interactive buttons and selectable elements. |
| ScrollView | Allows users to scroll through screen content. |
| FlatList | Efficiently displays lists of historical measurements. |
| StyleSheet | Defines component appearance and layout. |

Flexbox properties, including `flexDirection`, `alignItems`, and
`justifyContent`, were used to arrange interface elements.


### 4.3 Application Screens

The application consists of three primary screens and two
additional screens.

| Screen | Functionality |
| --- | --- |
| Home | Displays current temperature, relative humidity, and connection status. |
| Devices | Allows users to scan for, connect to, and disconnect from the wearable device. |
| Activity | Displays historical temperature and humidity trends across selectable time ranges. |
| Settings | Allows users to switch between Celsius and Fahrenheit. |
| Reading History | Displays individual historical sensor measurements stored in the local database. |


## 5. Custom Components

Components were developed to display sensor measurements
and historical trends. Both utilize the react-native-svg
library.

### 5.1 Temperature Gauge

<img src="docs/images/temperature gauge.png" width="250">

File: `src/components/TemperatureGauge.tsx`

The temperature gauge displays the current skin temperature using
two overlapping SVG circles. The first circle serves as the
background, while the second circle represents the current
temperature relative to a predefined display range.

The component receives the temperature measurement through a prop
(a value passed from a parent component).

The circumference and normalized temperature are calculated to
determine how much of the circular gauge should be filled.


```tsx
const radius = 105;
const circumference = 2 * Math.PI * radius;

const minTemp = 25;
const maxTemp = 45;

const progress = Math.max(
    0,
    Math.min(1, (temperature - minTemp) / (maxTemp - minTemp))
);
```

The strokeDashoffset property determines the visible portion
of the foreground circle.

```tsx
strokeDashoffset={circumference * (1 - progress)}
```

The temperature display range is independent of the device's
alert thresholds.

The component also accesses the Settings Context to display
the temperature in Celsius or Fahrenheit according to the
user's preference.

### 5.2 Sensor Charts

<img src="docs/images/sensor chart.png" width="250">

File: `src/components/SensorChart.tsx`

The SensorChart component is used to display historical
temperature and humidity measurements on the Activity screen.

The component receives historical readings, the selected time
range, and the measurement type through props.

SVG elements are used to construct the chart:

| SVG Element | Purpose |
| --- | --- |
| Line | Chart axes and gridlines |
| Polyline | Connects historical measurements |
| Circle | Represents individual data points |
| Rect | Provides an interactive selection area |
| Text | Displays axis labels |

Timestamps are converted into horizontal coordinates, while
sensor measurements are normalized into vertical coordinates.

A horizontal ScrollView allows users to navigate through
larger datasets. Users can also select individual data points
to view their corresponding measurements.

Data aggregation and statistical calculations are performed
using utility functions in `src/data/readingUtils.ts`.

The highest, average, and lowest measurements are displayed
alongside each chart.


## 6. Bluetooth Communication

Bluetooth Low Energy (BLE) communication was implemented using
the react-native-ble-plx library. The ESP32-C3 operates as the
peripheral device, while the smartphone operates as the central
device.

All Bluetooth operations are managed within
`src/context/BluetoothContext.tsx`.

### 6.1 Bluetooth Configuration

Install the Bluetooth library using the following command:

```bash
npx expo install react-native-ble-plx
```

To enable native Bluetooth functionality, add the Bluetooth
plugin to the plugins array within `app.json`.

```json
[
    "react-native-ble-plx",
    {
        "isBackgroundEnabled": true,
        "modes": ["central"],
        "bluetoothAlwaysPermission": "Allow Ice Ice Baby to connect to your wearable and monitor temperature and humidity."
    }
]
```

This configuration enables the required iOS Bluetooth
permission and background Bluetooth mode.

### 6.2 Bluetooth Services and Characteristics

BLE communication is organized into services and characteristics.
A service groups related functions, while a characteristic
provides a location through which data can be read, written,
or transmitted.

Each service and characteristic is identified using a
Universally Unique Identifier (UUID).

| Identifier | UUID | Purpose |
| --- | --- | --- |
| Service | `7a100001-6b32-4c91-9e42-123456789abc` | Identifies the wearable's BLE service |
| Sensor Characteristic | `7a100002-6b32-4c91-9e42-123456789abc` | Transmits sensor measurements and status information |
| Control Characteristic | `7a100004-6b32-4c91-9e42-123456789abc` | Sends monitoring start and stop commands |

The UUIDs defined within the application must match those
defined within the microcontroller firmware.

### 6.3 Bluetooth Context

React Context was used to centralize Bluetooth communication
and share sensor readings and connection status across multiple
application screens.

The BluetoothProvider is placed within the application's root
layout to maintain a shared Bluetooth connection when navigating
between screens.

Each screen accesses Bluetooth information and functions through
the `useBluetooth()` hook.

The Bluetooth Context manages:

- Bluetooth availability.
- Nearby compatible devices.
- Scanning status.
- Connection status.
- The connected device.
- The most recent sensor reading.
- Connection and disconnection functions.

### 6.4 Device Discovery and Connection

A BleManager instance is created to manage Bluetooth
operations throughout the application.

The connection process consists of the following steps:

1. Verify that Bluetooth is enabled.
2. Scan for nearby devices advertising the specified service UUID.
3. Display compatible devices on the Devices screen.
4. Connect to the device selected by the user.
5. Discover the device's services and characteristics.
6. Subscribe to the sensor characteristic.
7. Begin receiving sensor measurements.

Filtering devices using the service UUID prevents unrelated
Bluetooth devices from appearing in the application's
device list.

### 6.5 Receiving and Processing Sensor Measurements

The microcontroller transmits sensor measurements as a
comma-separated string containing four values:

```text
temperature,humidity,alertStatus,calibrationComplete
```

An example transmission is:

```text
32.57,65.2,1,1
```

| Field | Example | Description |
| --- | --- | --- |
| Temperature | 32.57 | Skin temperature in degrees Celsius |
| Humidity | 65.2 | Relative humidity percentage |
| Alert Status | 1 | Threshold warning status |
| Calibration Complete | 1 | Indicates that calibration is complete |

The alert status is represented using three possible values:

- 0: No threshold warning.
- 1: Elevated humidity warning.
- 2: Combined elevated temperature and humidity warning.

The calibration status is represented using a binary value,
where 0 indicates incomplete calibration and 1 indicates
completed calibration.

Incoming characteristic values are provided to the application
in Base64 format by react-native-ble-plx. The base64-js library
is used to decode the received values.

The decoded string is separated into individual fields,
converted into numerical values, and validated.

Each valid reading is assigned a timestamp, used to update
the current measurement displayed on the Home screen, and
stored in the local SQLite database.

### 6.6 Disconnection and Reconnection

The application distinguishes between intentional and
unintentional Bluetooth disconnections.

During an unintentional disconnection, the application
attempts to reconnect to the previously connected device
at five-second intervals.

During an intentional disconnection, automatic reconnection
is disabled until the user manually initiates another
connection.

The control characteristic allows the application to send
monitoring commands to the microcontroller.

| Command | Value |
| --- | --- |
| STOP | 0 |
| START | 1 |

These commands allow monitoring to be controlled independently
of the Bluetooth connection.

The current implementation of Ice Ice Baby does not recover measurements
generated during periods of lost Bluetooth connectivity.


## 7. SQLite Database

File: `src/database/readingsDatabase.ts`

SQLite was selected to provide persistent local storage of
sensor measurements without requiring an internet connection
or an external server.

### 7.1 Database Setup

Install the SQLite library using the following command:

```bash
npx expo install expo-sqlite
```

The database is initialized using the expo-sqlite library.
A readings table is created if one does not already exist.

### 7.2 Database Structure

Each sensor reading contains the following fields:

| Field | Data Type | Description |
| --- | --- | --- |
| id | INTEGER | Unique reading identifier |
| timestamp | INTEGER | Time the reading was received |
| temperature | REAL | Temperature in degrees Celsius |
| humidity | REAL | Relative humidity percentage |
| alert_status | INTEGER | Threshold warning status |
| calibration_complete | INTEGER | Calibration status |

```ts
    `
        CREATE TABLE IF NOT EXISTS readings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          timestamp INTEGER NOT NULL,
          temperature REAL NOT NULL,
          humidity REAL NOT NULL,
          alert_status INTEGER NOT NULL DEFAULT 0
          CHECK (alert_status IN (0, 1, 2)),
          calibration_complete INTEGER NOT NULL DEFAULT 0
          CHECK (calibration_complete IN (0, 1))
        );
`
```
Temperature measurements are stored in Celsius regardless
of the user's preferred display unit.

### 7.3 Storing and Retrieving Data

When a valid sensor reading is received through Bluetooth,
the `saveReading()` function is called to insert the
measurement into the database.
```ts
 await db.runAsync(
    `INSERT INTO readings
      (timestamp, temperature, humidity, alert_status, calibration_complete)
     VALUES (?, ?, ?, ?, ?)`,
```

The Activity screen retrieves measurements within the
selected time range to generate historical charts.

The Reading History screen retrieves individual measurements
and displays them in chronological order, with the most
recent measurements appearing first.

Because the database is stored locally, previously saved
measurements will remain accessible after the application is
closed or disconnected from the wearable.


## 8. Notifications

<p align="center">
  <img src="docs/images/notification.png" width="250">
</p>

<p align="center">
  <em>Example threshold notification.</em>
</p>

File: `src/services/notifications.ts`

Local notifications were implemented using the
expo-notifications library.

### 8.1 Notification Setup

Install the notification library using the following command:

```bash
npx expo install expo-notifications
```

Notification permissions must be requested from the user
before notification banners can be displayed.

Local notifications were selected because they do not require
an external server or internet connection.

### 8.2 Notification Triggers

The microcontroller determines whether the sensor measurements
exceed the established thresholds and transmits the corresponding
alert status to the application.

The Bluetooth Context processes the incoming alert status and
calls the notification service when necessary.

Notifications are generated for the following conditions:

| Condition | Notification Purpose |
| --- | --- |
| Elevated humidity | Warns the caregiver of increased moisture levels. |
| Elevated temperature and humidity | Warns the caregiver of conditions associated with overheating and heat rash. |
| Unexpected Bluetooth disconnection | Informs the caregiver that live monitoring has been interrupted. |
| Sensor error | Informs the caregiver of an invalid sensor measurement. |

### 8.3 Notification Management

The previous alert status is tracked to prevent repeated
notifications from being generated with every incoming
sensor measurement.

Threshold notifications are enabled after the microcontroller
completes its calibration process.


## 9. Building and Running the Application
### 9.1 Configuring the iPhone for Development

1. Open Xcode on the Mac.
2. Connect the iPhone to the Mac using a USB cable.
3. Unlock the iPhone and select "Trust This Computer" if prompted.
4. In Xcode, navigate to Window > Devices and Simulators.
5. Select the connected iPhone and allow Xcode to prepare
   the device for development.
6. On the iPhone, navigate to Settings > Privacy & Security
   > Developer Mode.
7. Enable Developer Mode and restart the iPhone when prompted.
8. After restarting, confirm that Developer Mode should
   be enabled.

### 9.2 Creating a Development Build

Open the project directory in the terminal and run:

```bash
npx expo run:ios --device
```

Select the connected iPhone when prompted.

If a signing error occurs, open the generated iOS workspace
in Xcode and navigate to Signing & Capabilities.

Enable automatic signing and select an Apple development team.
Once signing has been configured, retry the build command.

### 9.3 Starting the Development Server

Once the development build has been installed, start the
Expo development server using:

```bash
npx expo start --dev-client
```

Ensure that the smartphone and computer are connected to
the same network.

Open the installed application and connect to the
development server.

Changes to TypeScript files and interface styling can
generally be viewed without recompiling the native
application. Changes to native dependencies or permissions may 
requirea new development build.

### 9.3 Testing Application Functionality
Once the application is running:

1. Power on the wearable device.
2. Enable Bluetooth on the smartphone.
3. Navigate to the Devices screen.
4. Scan for and connect to the IceIceBaby device.
5. Verify that temperature and humidity measurements
   appear on the Home screen.
6. Navigate to the Activity screen and verify that
   historical measurements are displayed.
7. Verify that notifications are generated when the
   established alert conditions are met.
8. Test automatic reconnection by temporarily interrupting
   the Bluetooth connection.
9. Verify that manually disconnecting the device disables
   automatic reconnection.


## 10. Current Limitations

- Application development and testing primarily focused on iOS.
- Measurements transmitted during Bluetooth disconnections
  cannot be recovered by the application.
- Historical measurements are stored locally rather than
  synchronized with an external server.
- Background monitoring is subject to operating system
  restrictions.
- Additional clinical validation is required before the
  device can be used as a medical monitoring system.
