
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ConnectionStatus = "disconnected" | "connecting" | "connected";

export default function DevicesPage() {
    const [connectionStatus] = useState<ConnectionStatus>("disconnected");
    const [isScanning] = useState(false);

    return (
        <SafeAreaView
            style={styles.container}
            edges={["top", "left", "right"]}
        >
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Devices</Text>

                <Pressable
                    onPress={() => router.push("/settings")}
                    accessibilityLabel="Settings"
                >
                    <Ionicons
                        name="settings-outline"
                        size={28}
                        color="#397A9B"
                    />
                </Pressable>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Connection Status */}
                <View style={styles.statusCard}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.sectionTitle}>
                            Bluetooth Status
                        </Text>

                        <View style={styles.statusBadge}>
                            <View style={styles.statusDot} />
                            <Text style={styles.statusText}>
                                {connectionStatus === "connected"
                                    ? "Connected"
                                    : connectionStatus === "connecting"
                                    ? "Connecting"
                                    : "Disconnected"}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.description}>
                        {connectionStatus === "connected"
                            ? "Your wearable is connected."
                            : "Connect your Ice Ice Baby wearable to receive sensor readings."}
                    </Text>
                </View>

                {/* Available Devices */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                        Available Devices
                    </Text>
                    <Text style={styles.deviceCount}>
                        0 found
                    </Text>
                </View>

                {/* Empty Device List */}
                <View style={styles.emptyCard}>
                    {isScanning ? (
                        <ActivityIndicator
                            size="large"
                            color="#397A9B"
                        />
                    ) : (
                        <Ionicons
                            name="bluetooth-outline"
                            size={44}
                            color="#8CA9B6"
                        />
                    )}

                    <Text style={styles.emptyTitle}>
                        {isScanning
                            ? "Searching for devices..."
                            : "No devices found"}
                    </Text>

                    <Text style={styles.emptyDescription}>
                        Make sure your wearable is powered on
                        and nearby.
                    </Text>
                </View>

                {/* Scan Button */}
                <Pressable
                    style={styles.scanButton}
                    disabled={isScanning}
                    accessibilityRole="button"
                >
                    <Ionicons
                        name="search-outline"
                        size={20}
                        color="#FFFFFF"
                    />
                    <Text style={styles.scanButtonText}>
                        {isScanning
                            ? "Scanning..."
                            : "Scan for Devices"}
                    </Text>
                </Pressable>

                <Text style={styles.helpText}>
                    Your wearable must be powered on and
                    advertising over Bluetooth to appear here.
                </Text>
            </ScrollView>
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
        paddingTop: 12,
        paddingBottom: 18,
    },
    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#263A40",
    },
    content: {
        paddingHorizontal: 24,
        paddingBottom: 32,
    },
    statusCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 18,
        marginBottom: 28,
        borderWidth: 1,
        borderColor: "#E5EEF1",
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: "600",
        color: "#263A40",
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F1F5F7",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#94A3B8",
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B",
    },
    description: {
        fontSize: 14,
        lineHeight: 21,
        color: "#64748B",
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
    },
    deviceCount: {
        fontSize: 13,
        color: "#64748B",
    },
    emptyCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E5EEF1",
        alignItems: "center",
        paddingVertical: 42,
        paddingHorizontal: 20,
        marginBottom: 18,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#263A40",
        marginTop: 14,
        marginBottom: 8,
    },
    emptyDescription: {
        fontSize: 13,
        color: "#64748B",
        textAlign: "center",
        lineHeight: 19,
    },
    scanButton: {
        backgroundColor: "#397A9B",
        borderRadius: 12,
        paddingVertical: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
    },
    scanButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },
    helpText: {
        fontSize: 12,
        lineHeight: 18,
        color: "#64748B",
        textAlign: "center",
        marginTop: 16,
    },
});
