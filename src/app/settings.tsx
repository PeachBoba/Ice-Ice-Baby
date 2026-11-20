import { useSettings } from "../context/SettingsContext";
import {
    View,
    Text,
    Pressable,
    Switch,
    ScrollView,
    StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

export default function SettingsPage() {

    // Notification preferences
       const {
        temperatureUnit,
        setTemperatureUnit,
        temperatureAlerts,
        setTemperatureAlerts,
        humidityAlerts,
        setHumidityAlerts,
        disconnectAlerts,
        setDisconnectAlerts,
        notificationSound,
        setNotificationSound,
        vibration,
        setVibration,
    } = useSettings();

    return (
        <SafeAreaView style={styles.container}>

            {/* HEADER */}
            <View style={styles.header}>

                <Pressable
                    onPress={() => router.back()}
                    accessibilityLabel="Go back"
                    accessibilityRole="button"
                    style={styles.backButton}
                >
                    <Ionicons
                        name="chevron-back"
                        size={28}
                        color="#263A40"
                    />
                </Pressable>

                <Text style={styles.title}>
                    Settings
                </Text>

                <View style={styles.headerSpacer} />

            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                {/* DISPLAY SETTINGS */}

                <Text style={styles.sectionTitle}>
                    DISPLAY
                </Text>

                <View style={styles.card}>

                    <View style={styles.settingLabel}>
                        <Ionicons
                            name="thermometer-outline"
                            size={24}
                            color="#397A9B"
                        />

                        <Text style={styles.settingText}>
                            Temperature Units
                        </Text>
                    </View>

                    <View style={styles.unitSelector}>

                        <Pressable
                            onPress={() =>
                                setTemperatureUnit("C")
                            }
                            style={[
                                styles.unitButton,
                                temperatureUnit === "C" &&
                                    styles.selectedUnit
                            ]}
                        >
                            <Text style={[
                                styles.unitText,
                                temperatureUnit === "C" &&
                                    styles.selectedUnitText
                            ]}>
                                Celsius (°C)
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() =>
                                setTemperatureUnit("F")
                            }
                            style={[
                                styles.unitButton,
                                temperatureUnit === "F" &&
                                    styles.selectedUnit
                            ]}
                        >
                            <Text style={[
                                styles.unitText,
                                temperatureUnit === "F" &&
                                    styles.selectedUnitText
                            ]}>
                                Fahrenheit (°F)
                            </Text>
                        </Pressable>

                    </View>

                </View>

                {/* NOTIFICATION SETTINGS */}

                <Text style={styles.sectionTitle}>
                    NOTIFICATIONS
                </Text>

                <View style={styles.card}>

                    <SettingRow
                        icon="thermometer-outline"
                        label="Temperature Alerts"
                        value={temperatureAlerts}
                        onChange={setTemperatureAlerts}
                    />

                    <View style={styles.divider} />

                    <SettingRow
                        icon="water-outline"
                        label="Humidity Alerts"
                        value={humidityAlerts}
                        onChange={setHumidityAlerts}
                    />

                    <View style={styles.divider} />

                    <SettingRow
                        icon="bluetooth-outline"
                        label="Disconnection Alerts"
                        value={disconnectAlerts}
                        onChange={setDisconnectAlerts}
                    />

                    <View style={styles.divider} />

                    <SettingRow
                        icon="volume-high-outline"
                        label="Notification Sound"
                        value={notificationSound}
                        onChange={setNotificationSound}
                    />

                    <View style={styles.divider} />

                    <SettingRow
                        icon="phone-portrait-outline"
                        label="Vibration"
                        value={vibration}
                        onChange={setVibration}
                    />

                </View>

                {/* ABOUT */}

                <Text style={styles.sectionTitle}>
                    ABOUT
                </Text>

                <View style={styles.card}>

                    <View style={styles.settingRow}>
                        <Text style={styles.settingText}>
                            App Version
                        </Text>

                        <Text style={styles.secondaryText}>
                            1.0.0
                        </Text>
                    </View>

                </View>

            </ScrollView>

        </SafeAreaView>
    );
}
type SettingRowProps = {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value: boolean;
    onChange: (value: boolean) => void;
};

function SettingRow({
    icon,
    label,
    value,
    onChange,
}: SettingRowProps) {

    return (
        <View style={styles.settingRow}>

            <View style={styles.settingLabel}>

                <Ionicons
                    name={icon}
                    size={24}
                    color="#397A9B"
                />

                <Text style={styles.settingText}>
                    {label}
                </Text>

            </View>

            <Switch
                value={value}
                onValueChange={onChange}
                accessibilityLabel={label}
                trackColor={{
                    false: "#D1D5DB",
                    true: "#80BBA7",
                }}
                thumbColor="#FFFFFF"
            />

        </View>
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
        paddingHorizontal: 20,
        paddingVertical: 16,
    },

    backButton: {
        width: 44,
        height: 44,
        justifyContent: "center",
        alignItems: "center",
    },

    headerSpacer: {
        width: 44,
    },

    title: {
        fontSize: 24,
        fontWeight: "600",
        color: "#263A40",
    },

    content: {
        paddingHorizontal: 24,
        paddingBottom: 32,
    },

    sectionTitle: {
        fontSize: 13,
        fontWeight: "600",
        color: "#64748B",
        letterSpacing: 1,
        marginTop: 24,
        marginBottom: 12,
    },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderWidth: 1,
        borderColor: "#E2E8EB",
    },

    settingRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 64,
        gap: 8,
    },

    settingLabel: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        flexShrink: 1,
    },

    settingText: {
        fontSize: 15,
        color: "#263A40",
        flexShrink: 1,
    },

    secondaryText: {
        fontSize: 14,
        color: "#64748B",
    },

    divider: {
        height: 1,
        backgroundColor: "#E2E8EB",
    },

    unitSelector: {
        flexDirection: "row",
        backgroundColor: "#F0F4F6",
        borderRadius: 10,
        padding: 4,
        marginTop: 16,
        marginBottom: 8,
    },

    unitButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 12,
        borderRadius: 8,
    },

    selectedUnit: {
        backgroundColor: "#397A9B",
    },

    unitText: {
        fontSize: 14,
        fontWeight: "500",
        color: "#64748B",
    },

    selectedUnitText: {
        color: "#FFFFFF",
    },

});
