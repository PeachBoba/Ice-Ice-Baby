import { useCallback, useMemo, useState } from "react";

import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import SensorChart from "../../components/SensorChart";

// import { mockReadings } from
//     "../../data/mockReadings";
import { useFocusEffect } from "expo-router";

import {
    getReadingsInRange,
    type StoredReading,
} from "../../database/readingsDatabase";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
    aggregateReadings,
    filterReadings,
    type TimeRange,
} from "../../data/readingUtils";

const ranges: TimeRange[] = [
    "Hour",
    "Day",
    "Week",
    "Month",
    "Year",
];

export default function ActivityPage() {

    const [range, setRange] =
        useState<TimeRange>("Day");
    const [readings, setReadings] = useState<StoredReading[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useFocusEffect(
        useCallback(() => {
            let active = true;

            async function loadReadings() {
                setLoading(true);
                setError(null);

                try {
                    const now = new Date();

                    // Start of the current calendar year
                    const startOfYear = new Date(
                        now.getFullYear(),
                        0,
                        1
                    ).getTime();

                    const results = await getReadingsInRange(
                        startOfYear,
                        Date.now() + 1
                    );

                    if (active) {
                        setReadings(results);
                    }
                } catch (err) {
                    console.error(
                        "Failed to load Activity readings:",
                        err
                    );

                    if (active) {
                        setError("Unable to load stored readings.");
                    }
                } finally {
                    if (active) {
                        setLoading(false);
                    }
                }
            }

            loadReadings();

            return () => {
                active = false;
            };
        }, [])
    );

    const filteredReadings = useMemo(() => filterReadings(readings, range),
        [readings, range]
    );

    const temperatureReadings = useMemo(
        () => filteredReadings.filter(
            r => r.temperature !== -30
        ),
        [filteredReadings]
    );

    const humidityReadings = useMemo(
        () => filteredReadings.filter(
            r => r.humidity !== -30
        ),
        [filteredReadings]
    );

    const temperatureGraphReadings = useMemo(
        () => aggregateReadings(
            temperatureReadings,
            range
        ),
        [temperatureReadings, range]
    );

    const humidityGraphReadings = useMemo(
        () => aggregateReadings(
            humidityReadings,
            range
        ),
        [humidityReadings, range]
    );

    const periodLabels = {
        Hour: "Last 60 minutes",
        Day: "Today",
        Week: "Last 7 days",
        Month: "This month",
        Year: "This year",
    };

    return (
        <SafeAreaView
            style={styles.container}
            edges={["top", "left", "right"]}
        >

            {/* PAGE HEADER */}

            <View style={styles.header}>
                <Text style={styles.title}>
                    Activity
                </Text>
                <Pressable
                    style={styles.settingsButton}
                    onPress={() => router.push("/settings")}
                    accessibilityLabel="Settings"
                    accessibilityRole="button"
                >
                    <Ionicons
                        name="settings-outline"
                        size={28}
                        color="#397A9B"
                    />
                </Pressable>
            </View>

            {/* FLOATING TIME RANGE SELECTOR */}

            <View style={styles.rangeSelector}>

                {ranges.map((item) => (

                    <Pressable
                        key={item}
                        onPress={() => setRange(item)}
                        accessibilityRole="button"
                        accessibilityState={{
                            selected: range === item
                        }}
                        style={[
                            styles.rangeButton,
                            range === item &&
                            styles.selectedRange,
                        ]}
                    >

                        <Text style={[
                            styles.rangeText,
                            range === item &&
                            styles.selectedRangeText,
                        ]}>
                            {item}
                        </Text>

                    </Pressable>

                ))}

            </View>

            {/* SCROLLABLE GRAPHS */}

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                <Text style={styles.periodLabel}>
                    {periodLabels[range]}
                </Text>

                <Text style={styles.mockLabel}>
                    {loading
                        ? "Loading stored readings..."
                        : error
                            ? error
                            : `${filteredReadings.length} stored readings`}
                </Text>

                <SensorChart
                    key={`temperature-${range}`}
                    title="Skin Temperature"
                    metric="temperature"
                    readings={temperatureReadings}
                    graphReadings={temperatureGraphReadings}
                    range={range}
                    color="#397A9B"
                />

                <SensorChart
                    key={`humidity-${range}`}
                    title="Relative Humidity"
                    metric="humidity"
                    readings={humidityReadings}
                    graphReadings={humidityGraphReadings}
                    range={range}
                    color="#64A991"
                />
                <Pressable
                    style={{
                        backgroundColor: "#E5EEF1",
                        borderRadius: 12,
                        padding: 16,
                        marginBottom: 24,
                        alignItems: "center",
                    }}
                    onPress={() => router.push("/readings")}
                >
                    <Text
                        style={{
                            color: "#397A9B",
                            fontSize: 15,
                            fontWeight: "600",
                        }}
                    >
                        View All Readings
                    </Text>
                </Pressable>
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
        paddingTop: 16,
        paddingBottom: 20,
    },

    settingsButton: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },

    title: {
        fontSize: 32,
        fontWeight: "700",
        color: "#263A40",
    },

    rangeSelector: {
        flexDirection: "row",
        backgroundColor: "#E5EEF1",
        marginHorizontal: 24,
        marginBottom: 16,
        padding: 4,
        borderRadius: 30,
    },

    rangeButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 12,
        borderRadius: 26,
    },

    selectedRange: {
        backgroundColor: "#397A9B",
    },

    rangeText: {
        fontSize: 13,
        fontWeight: "500",
        color: "#64748B",
    },

    selectedRangeText: {
        color: "#FFFFFF",
    },

    content: {
        paddingHorizontal: 24,
        paddingBottom: 24,
    },

    periodLabel: {
        fontSize: 16,
        fontWeight: "600",
        color: "#263A40",
        marginBottom: 4,
    },

    mockLabel: {
        fontSize: 12,
        color: "#64748B",
        marginBottom: 16,
    },

});