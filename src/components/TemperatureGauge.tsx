import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useSettings } from "../context/SettingsContext";

type GaugeProps = {
    temperature: number;
};

export default function TemperatureGauge({
    temperature,
}: GaugeProps) {
    const { temperatureUnit } = useSettings();

    const displayedTemperature =
        temperatureUnit === "F"
            ? temperature * (9 / 5) + 32
            : temperature;

    const radius = 105;
    const circumference = 2 * Math.PI * radius;

    // Temporary display range, not clinical thresholds
    const minTemp = 25;
    const maxTemp = 45;

    const progress = Math.max(
        0,
        Math.min(
            1,
            (temperature - minTemp) / (maxTemp - minTemp)
        )
    );

    return (
        <View style={styles.container}>
            <Svg width={260} height={260}>

                {/* Background circle */}
                <Circle
                    cx={130}
                    cy={130}
                    r={radius}
                    stroke="#E0E8E9"
                    strokeWidth={18}
                    fill="none"
                />

                {/* Temperature progress */}
                <Circle
                    cx={130}
                    cy={130}
                    r={radius}
                    stroke="#80BBA7"
                    strokeWidth={18}
                    fill="none"
                    strokeDasharray={
                        `${circumference} ${circumference}`
                    }
                    strokeDashoffset={
                        circumference * (1 - progress)
                    }
                    strokeLinecap="round"
                    rotation={-90}
                    origin="130, 130"
                />
            </Svg>

            <View style={styles.reading}>
                <Text style={styles.label}>
                    Skin Temperature
                </Text>

                <Text style={styles.temperature}>
                     {displayedTemperature.toFixed(1)}°{temperatureUnit}
                </Text>

                <Text style={styles.label}>
                    Current Reading
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: 260,
        height: 260,
        alignItems: "center",
        justifyContent: "center",
    },

    reading: {
        position: "absolute",
        alignItems: "center",
    },

    temperature: {
        fontSize: 42,
        fontWeight: "600",
        color: "#263A40",
    },

    label: {
        fontSize: 14,
        color: "#64748B",
    },
});