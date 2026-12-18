import { Alert } from "react-native";
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

import { saveReading } from "@/database/readingsDatabase";
import { initializeNotifications, sendNotification } from "@/services/notifications";
import { fromByteArray, toByteArray } from "base64-js";
import {
    BleManager,
    Device,
    State,
    Subscription,
} from "react-native-ble-plx";

const DEVICE_NAME = "IceIceBaby";

const SERVICE_UUID =
    "7a100001-6b32-4c91-9e42-123456789abc";

const CHARACTERISTIC_UUID =
    "7a100002-6b32-4c91-9e42-123456789abc";

const CONTROL_UUID = "7a100004-6b32-4c91-9e42-123456789abc";

async function setMonitoring(device: Device, enabled: boolean) {
    const command = enabled ? 1 : 0;
    await device.writeCharacteristicWithResponseForService(
        SERVICE_UUID, CONTROL_UUID, fromByteArray(Uint8Array.of(command))
    );
    for (let i = 0; i < 30; i++) {
        const state = await device.readCharacteristicForService(SERVICE_UUID, CONTROL_UUID);
        if (state.value && toByteArray(state.value)[0] === command) return;
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error("Wearable did not confirm monitoring command");
}

const RECONNECT_DELAY = 5000;
const CONNECTION_TIMEOUT = 10000;

type ConnectionStatus =
    | "disconnected"
    | "connecting"
    | "connected"
    | "reconnecting";

type AlertStatus = 0 | 1 | 2;

export type SensorReading = {
    timestamp: number;
    temperature: number;
    humidity: number;
    alertStatus: AlertStatus;
    calibrationComplete: boolean;
};

type BluetoothContextType = {
    bluetoothState: State;
    connectionStatus: ConnectionStatus;
    isScanning: boolean;
    availableDevices: Device[];
    connectedDevice: Device | null;
    latestReading: SensorReading | null;

    startScan: () => void;
    stopScan: () => Promise<void>;

    connectToDevice: (device: Device) => Promise<void>;
    disconnectDevice: () => Promise<void>;
};

const BluetoothContext =
    createContext<BluetoothContextType | undefined>(
        undefined
    );

function decodeSensorReading(
    value: string
): SensorReading | null {
    try {
        const decoded = String.fromCharCode(
            ...toByteArray(value)
        );

        const parts = decoded.split(",");

        if (
            parts.length !== 4 ||
            parts.some((part) => part.trim() === "")
        ) {
            return null;
        }

        const temperature = Number(parts[0]);
        const humidity = Number(parts[1]);
        const alertStatus = Number(parts[2]);
        const calibration = Number(parts[3]);

        if (
            !Number.isFinite(temperature) ||
            !Number.isFinite(humidity) ||
            (humidity !== -30 && (humidity < 0 || humidity > 100)) ||
            ![0, 1, 2].includes(alertStatus) ||
            ![0, 1].includes(calibration)
        ) {
            return null;
        }

        return {
            timestamp: Date.now(),
            temperature,
            humidity,
            alertStatus: alertStatus as AlertStatus,
            calibrationComplete: calibration === 1,
        };
    } catch (error) {
        console.log("Decoding error:", error);
        return null;
    }
}

export function BluetoothProvider({
    children,
}: {
    children: ReactNode;
}) {
    const previousAlert = useRef<AlertStatus>(0);
    const previousTemperatureFault = useRef(false);
    const previousHumidityFault = useRef(false);
    const stoppingRef = useRef(false);
    const managerRef = useRef<BleManager | null>(null);
    const monitorRef = useRef<Subscription | null>(null);
    const disconnectRef = useRef<Subscription | null>(null);
    const reconnectTimer = useRef<
        ReturnType<typeof setTimeout> | null
    >(null);
    const lastDeviceRef = useRef<Device | null>(null);
    const shouldReconnectRef = useRef(false);
    const bluetoothStateRef = useRef<State>(State.Unknown);
    const connectionInProgressRef = useRef(false);
    const activeDeviceRef = useRef<Device | null>(null);

    const scanTimer = useRef<
        ReturnType<typeof setTimeout> | null
    >(null);

    const [bluetoothState, setBluetoothState] =
        useState<State>(State.Unknown);

    const [connectionStatus, setConnectionStatus] =
        useState<ConnectionStatus>("disconnected");

    const [isScanning, setIsScanning] =
        useState(false);

    const [availableDevices, setAvailableDevices] =
        useState<Device[]>([]);

    const [connectedDevice, setConnectedDevice] =
        useState<Device | null>(null);

    const [latestReading, setLatestReading] =
        useState<SensorReading | null>(null);

    useEffect(() => {
        void initializeNotifications().catch(error => console.log("Notification permission error:", error));
        const manager = new BleManager();

        managerRef.current = manager;

        const subscription = manager.onStateChange(
            (state) => {
                bluetoothStateRef.current = state;
                setBluetoothState(state);
                console.log("Bluetooth state:", state);
            },
            true
        );
        manager.state()
            .then((state) => {
                console.log("Direct Bluetooth state:", state);
            })
            .catch((error) => {
                console.log("Bluetooth state error:", error);
            });

        return () => {
            shouldReconnectRef.current = false;
            cancelReconnectTimer();
            if (scanTimer.current) {
                clearTimeout(scanTimer.current);
                scanTimer.current = null;
            }

            subscription.remove();

            monitorRef.current?.remove();
            monitorRef.current = null;
            disconnectRef.current?.remove();
            disconnectRef.current = null;
            managerRef.current = null;
            activeDeviceRef.current = null;

            manager.stopDeviceScan()
                .catch(console.log)
                .finally(() => {
                    manager.destroy().catch(console.log);
                });
        };
    }, []);

    // turn off bluetooth reconnection
    function cancelReconnectTimer() {
        if (reconnectTimer.current) {
            clearTimeout(reconnectTimer.current);
            reconnectTimer.current = null;
        }
    }
    function scheduleReconnect() {
        cancelReconnectTimer();

        if (
            !shouldReconnectRef.current ||
            !lastDeviceRef.current ||
            !managerRef.current
        ) {
            return;
        }

        setConnectionStatus("reconnecting");

        reconnectTimer.current = setTimeout(async () => {
            reconnectTimer.current = null;

            if (
                !shouldReconnectRef.current ||
                !lastDeviceRef.current ||
                !managerRef.current
            ) {
                return;
            }
            // Wait until Bluetooth is available
            if (bluetoothStateRef.current !== State.PoweredOn) {
                scheduleReconnect();
                return;
            }

            if (connectionInProgressRef.current) {// Prevent overlapping connection attempts
                scheduleReconnect();
                return;
            }
            console.log("Attempting automatic reconnection...");
            await connectToDevice(lastDeviceRef.current, true);
        }, RECONNECT_DELAY);
    }


    async function stopScan() {
        if (scanTimer.current) {
            clearTimeout(scanTimer.current);
            scanTimer.current = null;
        }
        try {
            await managerRef.current?.stopDeviceScan();
        } catch (error) {
            console.log("Stop scan error:", error);
        }
        setIsScanning(false);
    }
    async function startScan() {
        if (
            connectionInProgressRef.current ||
            shouldReconnectRef.current
        ) {
            return;
        }
        const manager = managerRef.current;

        if (!manager || bluetoothState !== State.PoweredOn) {
            console.log("Bluetooth is not ready");
            return;
        }

        await stopScan();
        setAvailableDevices([]);
        setIsScanning(true);

        manager.startDeviceScan(
            [SERVICE_UUID],
            null,
            (error, device) => {
                if (error) {
                    console.log("Scan error:", error);
                    stopScan();
                    return;
                }

                if (!device) {
                    return;
                }

                console.log("Device found:", device.name);

                setAvailableDevices((previousDevices) => {
                    const alreadyExists = previousDevices.some(
                        (item) => item.id === device.id
                    );

                    if (alreadyExists) {
                        return previousDevices;
                    }

                    return [...previousDevices, device];
                });
            }
        );

        scanTimer.current = setTimeout(() => {
            stopScan();
        }, 10000);
    }
    function notify(title: string, body: string) {
        void Promise.resolve().then(() => sendNotification(title, body))
            .catch(error => console.log("Notification error:", error));
    }
    function processNotifications(reading: SensorReading) {
        const temperatureFault = reading.temperature === -30;
        const humidityFault = reading.humidity === -30;
        if (temperatureFault && !previousTemperatureFault.current) {
            notify("Temperature sensor unavailable", "Check the wearable temperature sensor.");
        }
        if (humidityFault && !previousHumidityFault.current) {
            notify("Humidity sensor unavailable", "Check the wearable humidity sensor.");
        }
        previousTemperatureFault.current = temperatureFault;
        previousHumidityFault.current = humidityFault;
        const alert = reading.calibrationComplete ? reading.alertStatus : 0;
        if (alert === 2 && previousAlert.current !== 2) {
            notify("Elevated temperature and humidity", "Check the infant and wearable readings.");
        } else if (alert === 1 && previousAlert.current === 0) {
            notify("Elevated humidity", "Check the infant and wearable readings.");
        }
        previousAlert.current = alert;
    }

    function subscribeToReadings(device: Device) {
        monitorRef.current?.remove();
        monitorRef.current =
            device.monitorCharacteristicForService(
                SERVICE_UUID,
                CHARACTERISTIC_UUID,
                (error, characteristic) => {
                    if (error) {
                        console.log("Monitoring error:", error);
                        return;
                    }
                    if (activeDeviceRef.current !== device || stoppingRef.current) return;
                    if (!characteristic?.value) {
                        return;
                    }

                    const reading = decodeSensorReading(
                        characteristic.value
                    );
                    if (!reading) {
                        console.log("Invalid sensor packet");
                        return;
                    }
                    setLatestReading(reading);
                    processNotifications(reading);
                    console.log("Live sensor reading:", reading);
                    saveReading(
                        reading.timestamp,
                        reading.temperature,
                        reading.humidity,
                        reading.alertStatus,
                        reading.calibrationComplete
                    )
                        .then(() => {
                            console.log("Reading saved to SQLite");
                        })
                        .catch((error) => {
                            console.log("Database save error:", error);
                        });
                }
            );
    }
    function monitorDisconnection(device: Device) {
        disconnectRef.current?.remove();
        disconnectRef.current = device.onDisconnected(
            (error, disconnectedDevice) => {
                if (
                    activeDeviceRef.current?.id !== device.id
                ) {
                    return;
                }
                console.log(
                    "Device connection lost:",
                    disconnectedDevice?.name,
                    error
                );

                monitorRef.current?.remove();
                monitorRef.current = null;
                disconnectRef.current?.remove();
                disconnectRef.current = null;
                activeDeviceRef.current = null;

                setConnectedDevice(null);
                setLatestReading(null);
                if (shouldReconnectRef.current) {
                    if (!stoppingRef.current) notify("Wearable disconnected", "Live monitoring is interrupted. Attempting to reconnect.");
                    scheduleReconnect();
                } else {
                    setConnectionStatus("disconnected");
                }
            }
        );
    }
    async function connectToDevice(
        device: Device,
        isReconnect = false
    ) {
        const manager = managerRef.current;
        if (
            !manager ||
            connectionInProgressRef.current ||
            stoppingRef.current ||
            activeDeviceRef.current ||
            bluetoothStateRef.current !== State.PoweredOn
        ) {
            if (isReconnect && shouldReconnectRef.current) {
                scheduleReconnect();
            }
            return;
        }

        if (isReconnect && !shouldReconnectRef.current) {
            return;
        }

        connectionInProgressRef.current = true;
        cancelReconnectTimer();

        lastDeviceRef.current = device;
        shouldReconnectRef.current = true;
        setConnectionStatus(
            isReconnect ? "reconnecting" : "connecting"
        );
        let connected: Device | null = null;

        try {
            await stopScan();
            connected = await manager.connectToDevice(
                device.id,
                {
                    timeout: CONNECTION_TIMEOUT,
                }
            );

            await connected.discoverAllServicesAndCharacteristics();
            // Check whether the connection was cancelled
            if (
                !shouldReconnectRef.current ||
                managerRef.current !== manager
            ) {
                await connected.cancelConnection().catch(console.log);
                return;
            }
            activeDeviceRef.current = connected;
            lastDeviceRef.current = connected;
            monitorDisconnection(connected);
            subscribeToReadings(connected);
            // START is idempotent; an already-running wearable keeps its baseline.
            await setMonitoring(connected, true);
            if (!shouldReconnectRef.current || managerRef.current !== manager || stoppingRef.current) {
                await setMonitoring(connected, false).catch(console.log);
                await connected.cancelConnection().catch(console.log);
                return;
            }
            if (activeDeviceRef.current !== connected) throw new Error("Connection lost during START");
            setConnectedDevice(connected);
            setConnectionStatus("connected");

            console.log(
                isReconnect
                    ? "Automatically reconnected to:"
                    : "Connected to:",
                connected.name
            );

        } catch (error) {
            console.log("Connection error:", error);
            monitorRef.current?.remove();
            monitorRef.current = null;
            disconnectRef.current?.remove();
            disconnectRef.current = null;
            activeDeviceRef.current = null;

            if (connected) {
                await connected.cancelConnection().catch(console.log);
            }
            setConnectedDevice(null);
            setLatestReading(null);
            if (isReconnect && shouldReconnectRef.current) {
                scheduleReconnect();
            } else {
                shouldReconnectRef.current = false;
                setConnectionStatus("disconnected");
            }
        } finally {
            connectionInProgressRef.current = false;
        }
    }
    async function disconnectDevice() {
        if (stoppingRef.current) return;
        if (connectionInProgressRef.current) {
            Alert.alert("Connection in progress", "Wait for the connection attempt to finish before disconnecting.");
            return;
        }
        stoppingRef.current = true;
        const active = activeDeviceRef.current;
        if (active) {
            try {
                await setMonitoring(active, false);
            } catch (error) {
                console.log("STOP confirmation failed:", error);
                Alert.alert("Monitoring not confirmed stopped", "Reconnect if needed and try Disconnect again. The wearable may still be monitoring.");
                stoppingRef.current = false;
                return;
            }
        } else if (shouldReconnectRef.current) {
            Alert.alert("Wearable unreachable", "Automatic reconnection will be cancelled, but monitoring cannot be stopped until the wearable is reachable.");
        }
        previousAlert.current = 0;
        previousTemperatureFault.current = false;
        previousHumidityFault.current = false;

        // Disable automatic reconnection
        shouldReconnectRef.current = false;
        cancelReconnectTimer();
        const deviceId =
            activeDeviceRef.current?.id ??
            lastDeviceRef.current?.id;

        disconnectRef.current?.remove();
        disconnectRef.current = null;
        monitorRef.current?.remove();
        monitorRef.current = null;

        try {
            if (deviceId && managerRef.current) {
                await managerRef.current.cancelDeviceConnection(
                    deviceId
                );
            }
            console.log("Device manually disconnected");

        } catch (error) {
            console.log("Disconnection error:", error);

        } finally {
            activeDeviceRef.current = null;
            lastDeviceRef.current = null;
            setConnectedDevice(null);
            setLatestReading(null);
            setConnectionStatus("disconnected");
            stoppingRef.current = false;
        }
    }
    return (
        <BluetoothContext.Provider
            value={{
                bluetoothState,
                connectionStatus,
                isScanning,
                availableDevices,
                connectedDevice,
                latestReading,
                startScan,
                stopScan,
                connectToDevice,
                disconnectDevice,
            }}
        >
            {children}
        </BluetoothContext.Provider>
    );
}

export function useBluetooth() {
    const context = useContext(BluetoothContext);

    if (!context) {
        throw new Error(
            "useBluetooth must be used within a BluetoothProvider"
        );
    }

    return context;
}