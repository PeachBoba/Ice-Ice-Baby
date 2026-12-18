import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
//import { useState } from "react";
import { useBluetooth } from "@/context/BluetoothContext";
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import TemperatureGauge from "../../components/TemperatureGauge";

export default function HomePage() {

    // Temporary values for interface testing
    const {
        connectionStatus,
        latestReading,
    } = useBluetooth();

    const isConnected = connectionStatus === "connected";
    const isReconnecting = connectionStatus === "reconnecting";
    const isConnecting = connectionStatus === "connecting";
    const temperature = latestReading?.temperature ?? null;
    const humidity = latestReading?.humidity ?? null;
    const temperatureValid =
        temperature !== null && temperature !== -30;
    const humidityValid =
        humidity !== null && humidity !== -30;
    const calibrationComplete =
        latestReading?.calibrationComplete ?? false;
    const alertStatus = latestReading?.alertStatus ?? 0;

    return (
        <SafeAreaView style={styles.container}>

            {/*header*/}
            <View style={styles.header}>
                <Text style={styles.appName}>
                    Ice Ice Baby
                </Text>

                <Pressable
                    onPress={() => router.push("/settings")}
                    hitSlop={10}
                    accessibilityLabel="Settings"
                    accessibilityRole="button"
                    style={({ pressed }) => ({
                        opacity: pressed ? 0.5 : 1,
                    })}
                >
                    <Ionicons
                        name="settings-outline"
                        size={28}
                        color="#263A40"
                    />
                </Pressable>
            </View>

            {/* connection status */}
            <View style={styles.statusContainer}>
                <View
                    style={[
                        styles.statusDot,
                        {
                            backgroundColor: isConnected
                                ? "#57A989"
                                : isReconnecting || isConnecting
                                    ? "#D97706"
                                    : "#9CA3AF",
                        },
                    ]}
                />

                <Text style={styles.statusText}>
                    {isConnected
                        ? "Device Connected"
                        : isReconnecting
                            ? "Reconnecting..."
                            : isConnecting
                                ? "Connecting..."
                                : "Disconnected"}
                </Text>
            </View>

            {/* standard homepage */}
            <View style={styles.content}>

                {isConnected ? (

                    // connected mode
                    <View style={styles.connectedContent}>

                        {temperature !== null && temperatureValid ? (
                            <TemperatureGauge
                                temperature={temperature}
                            />
                        ) : (
                            <View style={styles.unavailableTemperature}>
                                <Ionicons
                                    name="thermometer-outline"
                                    size={48}
                                    color="#94A3B8"
                                />

                                <Text style={styles.unavailableValue}>
                                    --
                                </Text>

                                <Text style={styles.secondaryText}>
                                    {latestReading
                                        ? "Temperature sensor unavailable"
                                        : "Waiting for temperature reading"}
                                </Text>
                            </View>
                        )}

                        <View style={styles.humidityContainer}>
                            <Ionicons
                                name="water-outline"
                                size={30}
                                color="#397A9B"
                            />

                            <Text style={styles.humidityValue}>
                                {humidity !== null && humidityValid
                                    ? `${humidity.toFixed(1)}% RH`
                                    : "-- % RH"}
                            </Text>
                        </View>

                        <Text style={styles.secondaryText}>
                            {humidityValid
                                ? "Relative Humidity"
                                : latestReading
                                    ? "Humidity sensor unavailable"
                                    : "Waiting for humidity reading"}
                        </Text>
                        {latestReading && !calibrationComplete && (
                            <View style={styles.calibrationContainer}>
                                <Ionicons
                                    name="time-outline"
                                    size={18}
                                    color="#B45309"
                                />

                                <Text style={styles.calibrationText}>
                                    Humidity calibration in progress
                                </Text>
                            </View>
                        )}

                        {latestReading && alertStatus !== 0 && (
                            <View
                                style={[
                                    styles.alertContainer,
                                    {
                                        backgroundColor:
                                            alertStatus === 2
                                                ? "#FEE2E2"
                                                : "#FEF3C7",
                                    },
                                ]}
                            >
                                <Ionicons
                                    name="warning-outline"
                                    size={22}
                                    color={
                                        alertStatus === 2
                                            ? "#B91C1C"
                                            : "#B45309"
                                    }
                                />

                                <Text
                                    style={[
                                        styles.alertText,
                                        {
                                            color:
                                                alertStatus === 2
                                                    ? "#B91C1C"
                                                    : "#B45309",
                                        },
                                    ]}
                                >
                                    {alertStatus === 2
                                        ? "Elevated temperature and humidity"
                                        : "Elevated humidity detected"}
                                </Text>
                            </View>
                        )}

                        <Text style={styles.updateText}>
                            {latestReading
                                ? `Last received: ${new Date(
                                    latestReading.timestamp
                                ).toLocaleTimeString()}`
                                : "Waiting for sensor readings..."}
                        </Text>

                    </View>

                ) : (

                    // disconnected mode
                    <View style={styles.disconnectedContent}>

                        <Image
                            source={require(
                                "../../../assets/images/logo.png"
                            )}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                        <Text style={styles.heading}>
                            {isReconnecting
                                ? "Reconnecting to Device"
                                : isConnecting
                                    ? "Connecting to Device"
                                    : "No Device Connected"}
                        </Text>
                        <Text style={styles.description}>
                            {isReconnecting
                                ? "Connection lost. Attempting to restore the connection automatically."
                                : isConnecting
                                    ? "Establishing a connection to your wearable."
                                    : "Connect your monitor to view live temperature and humidity readings."}
                        </Text>

                        <Pressable
                            onPress={() => router.push("/devices")}
                            style={({ pressed }) => [
                                styles.connectButton,
                                { opacity: pressed ? 0.6 : 1 },
                            ]}
                        >
                            <Ionicons
                                name="bluetooth-outline"
                                size={20}
                                color="#FFFFFF"
                            />

                            <Text style={styles.buttonText}>
                                {isReconnecting || isConnecting
                                    ? "View Devices"
                                    : "Connect Device"}
                            </Text>
                        </Pressable>

                    </View>
                )}

            </View>

        </SafeAreaView>
    );
}
const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F7FBFC",
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 24,
        paddingVertical: 16,
    },

    appName: {
        fontSize: 22,
        fontWeight: "600",
        color: "#263A40",
    },

    statusContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
    },

    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },

    statusText: {
        fontSize: 13,
        color: "#64748B",
    },

    content: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
    },

    connectedContent: {
        alignItems: "center",
        gap: 8,
    },

    disconnectedContent: {
        alignItems: "center",
        width: "100%",
        gap: 16,
    },

    logo: {
        width: 180,
        height: 180,
    },

    heading: {
        fontSize: 22,
        fontWeight: "600",
        color: "#263A40",
        textAlign: "center",
    },

    description: {
        fontSize: 15,
        color: "#64748B",
        textAlign: "center",
        maxWidth: 280,
        lineHeight: 22,
    },

    connectButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#397A9B",
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
        marginTop: 8,
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "500",
    },

    humidityContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 16,
    },

    humidityValue: {
        fontSize: 32,
        fontWeight: "600",
        color: "#263A40",
    },

    secondaryText: {
        fontSize: 14,
        color: "#64748B",
    },

    updateText: {
        fontSize: 12,
        color: "#94A3B8",
        marginTop: 12,
    },
    unavailableTemperature: {
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 24,
    },

    unavailableValue: {
        fontSize: 48,
        fontWeight: "600",
        color: "#94A3B8",
    },

    calibrationContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFFBEB",
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 10,
        gap: 8,
        marginTop: 12,
    },

    calibrationText: {
        fontSize: 13,
        color: "#B45309",
        flexShrink: 1,
    },

    alertContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 10,
        gap: 8,
        marginTop: 12,
        maxWidth: 300,
    },

    alertText: {
        fontSize: 14,
        fontWeight: "500",
        flexShrink: 1,
    },

});
