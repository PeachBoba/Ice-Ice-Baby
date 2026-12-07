import { useState } from "react";

import {
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";

import Svg, {
    Circle,
    Line,
    Polyline,
    Rect,
    Text as SvgText,
} from "react-native-svg";

import { useSettings } from "../context/SettingsContext";

import type { SensorReading } from "../data/mockReadings";

import {
    calculateStats,
    type Metric,
    type TimeRange,
} from "../data/readingUtils";

type ChartProps = {
    title: string;
    metric: Metric;
    readings: SensorReading[];
    graphReadings: SensorReading[];
    range: TimeRange;
    color: string;
};
export default function SensorChart({
    title,
    metric,
    readings,
    graphReadings,
    range,
    color,
}: ChartProps) {

    const { temperatureUnit } = useSettings();

    const { width: screenWidth } =
        useWindowDimensions();

    const [selectedIndex, setSelectedIndex] =
        useState<number | null>(null);

    const visibleWidth = Math.max(220, screenWidth - 82);

    const pointSpacing = 20;

    const chartWidth = Math.max(
        visibleWidth,
        (graphReadings.length - 1) * pointSpacing + 54
    );

    const chartHeight = 220;

    const padding = {
        left: 42,
        right: 12,
        top: 15,
        bottom: 35,
    };

    const plotWidth =
        chartWidth - padding.left - padding.right;

    const plotHeight =
        chartHeight - padding.top - padding.bottom;

    const stats = calculateStats(readings, metric);

    const unit =
        metric === "temperature"
            ? `°${temperatureUnit}`
            : "%";

    function convertValue(value: number) {

        if (
            metric === "temperature" &&
            temperatureUnit === "F"
        ) {
            return value * 1.8 + 32;
        }

        return value;
    }

    function formatValue(value: number) {
        return convertValue(value).toFixed(1) + unit;
    }

    if (!stats || graphReadings.length === 0) {
        return (
            <View style={styles.card}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.emptyText}>
                    No readings available
                </Text>
            </View>
        );
    }

    const minValue = metric === "temperature"
        ? Math.min(30, Math.floor(stats.low))
        : 0;

    const maxValue = metric === "temperature"
        ? Math.max(40, Math.ceil(stats.high))
        : Math.max(100, Math.ceil(stats.high));

    const firstTime = graphReadings[0].timestamp;

    const lastTime =
        graphReadings[graphReadings.length - 1].timestamp;

    function getX(index: number) {
        if (graphReadings.length === 1) {
            return padding.left + plotWidth / 2;
         }
        if (firstTime === lastTime) {
            return (
                padding.left +
                (index / (graphReadings.length - 1)) * plotWidth
            );
        }
        return (
            padding.left +
            (
                (graphReadings[index].timestamp - firstTime)
                / (lastTime - firstTime)
            ) * plotWidth
        );
    }
    function selectNearestPoint(touchX: number) {

        let closestIndex = 0;
        let closestDistance = Infinity;

        for (let i = 0; i < graphReadings.length; i++) {

            const distance =
                Math.abs(getX(i) - touchX);

            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = i;
            }
        }

        setSelectedIndex(closestIndex);
    }
    function getY(value: number) {

        return (
            padding.top +
            plotHeight -
            (
                (value - minValue)
                / (maxValue - minValue)
            ) * plotHeight
        );
    }

    const points = graphReadings.map(
        (reading, index) =>
            `${getX(index)},${getY(reading[metric])}`
    ).join(" ");

    const selectedReading =
        selectedIndex !== null
            ? graphReadings[selectedIndex]
            : undefined;

    function formatTimestamp(timestamp: number) {

        const date = new Date(timestamp);

        if (range === "Hour" || range === "Day") {
            return date.toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit",
            });
        }

        if (range === "Year") {
            return date.toLocaleDateString([], {
                month: "short",
            });
        }

        return date.toLocaleDateString([], {
            month: "short",
            day: "numeric",
        });
    }
    function formatPeakTimestamp(timestamp: number) {

        const date = new Date(timestamp);

        if (range === "Hour" || range === "Day") {

            return date.toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit",
            });
        }

        return date.toLocaleString([], {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    }

   const tickCount =
    chartWidth <= visibleWidth
        ? Math.min(2, graphReadings.length)
        : Math.min(
              graphReadings.length,
              Math.max(2, Math.floor(plotWidth / 90))
          );

const tickIndices =
    tickCount <= 1
        ? [0]
        : Array.from(
              new Set(
                  Array.from(
                      { length: tickCount },
                      (_, i) =>
                          Math.round(
                              (i * (graphReadings.length - 1)) /
                              (tickCount - 1)
                          )
                  )
              )
          );

    return (
        <View style={styles.card}>

            <Text style={styles.title}>
                {title}
            </Text>

            <Text style={styles.timestamp}>
                {selectedReading
                    ? `${formatTimestamp(
                        selectedReading.timestamp
                    )} · ${
                        range === "Hour"
                            ? "Recorded reading"
                            : range === "Day"
                            ? "15-minute average"
                            : range === "Year"
                            ? "Monthly average"
                            : "Daily average"
                    }`
                    : "Average for selected period"}
            </Text>

            <Text style={[
                styles.selectedValue,
                { color }
            ]}>
                {formatValue(
                    selectedReading
                        ? selectedReading[metric]
                        : stats.average
                )}
            </Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={true}
                style={{ width: visibleWidth }}
                nestedScrollEnabled={true}
            >
            <Svg
                width={chartWidth}
                height={chartHeight}
            >

                {/* Horizontal grid lines */}

                {[0, 1, 2, 3, 4].map((tick) => {

                    const value =
                        minValue +
                        (maxValue - minValue) * tick / 4;

                    const y = getY(value);

                    return (
                        <ReactGridLine
                            key={tick}
                            y={y}
                            label={convertValue(value)
                                .toFixed(0)}
                            left={padding.left}
                            right={chartWidth - padding.right}
                        />
                    );
                })}

                {/* Graph line: mock data only */}
                {graphReadings.length >= 2 && (
                    <Polyline
                        points={points}
                        fill="none"
                        stroke={color}
                        strokeWidth={2.5}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                    /> 
                )}

                {/* Selected point indicator */}

                {selectedReading &&
                    selectedIndex !== null && (

                    <Line
                        x1={getX(selectedIndex)}
                        x2={getX(selectedIndex)}
                        y1={padding.top}
                        y2={padding.top + plotHeight}
                        stroke={color}
                        strokeDasharray="4 4"
                    />

                )}

                {/* Clickable data points */}

                {graphReadings.map((reading, index) => (

                    <Circle
                        key={reading.timestamp}
                        cx={getX(index)}
                        cy={getY(reading[metric])}
                        r={selectedIndex === index ? 6 : 3}
                        fill={color}
                    />

                ))}

                {/* Invisible, larger touch targets */}

                {/* Graph touch area */}

                <Rect
                    x={padding.left}
                    y={padding.top}
                    width={plotWidth}
                    height={plotHeight}
                    fill="transparent"
                    onPress={(event) => {
                        selectNearestPoint(
                            event.nativeEvent.locationX
                        );
                    }}
                />

                {/* X-axis labels */}

                {tickIndices.map((index, i) => (

                    <SvgText
                        key={index}
                        x={getX(index)}
                        y={chartHeight - 10}
                        fontSize={10}
                        fill="#64748B"
                        textAnchor={
                            i === 0 ? "start" :
                            i === tickIndices.length - 1
                                ? "end" : "middle"
                        }
                    >
                        {formatTimestamp(
                            graphReadings[index].timestamp
                        )}
                    </SvgText>

                ))}

            </Svg>
            </ScrollView>
            {chartWidth > visibleWidth && (
                <Text style={styles.scrollHint}>
                    Swipe to explore readings
                </Text>
            )}
            {/* Summary statistics */}

            <View style={styles.statsContainer}>

                <StatItem
                    label="High"
                    value={formatValue(stats.high)}
                    color={color}
                    timestamp={formatPeakTimestamp(
                        stats.highTimestamp
                    )}
                />

                <StatItem
                    label="Average"
                    value={formatValue(stats.average)}
                    color={color}
                />

                <StatItem
                    label="Low"
                    value={formatValue(stats.low)}
                    color={color}
                    timestamp={formatPeakTimestamp(
                        stats.lowTimestamp
                    )}
                />

            </View>

        </View>
    );
}
function ReactGridLine({
    y,
    label,
    left,
    right,
}: {
    y: number;
    label: string;
    left: number;
    right: number;
}) {

    return (
        <>
            <Line
                x1={left}
                x2={right}
                y1={y}
                y2={y}
                stroke="#E2E8EB"
                strokeDasharray="4 4"
            />

            <SvgText
                x={left - 8}
                y={y + 4}
                fontSize={10}
                fill="#64748B"
                textAnchor="end"
            >
                {label}
            </SvgText>
        </>
    );
}


function StatItem({
    label,
    value,
    color,
    timestamp,
}: {
    label: string;
    value: string;
    color: string;
    timestamp?: string;
}) {

    return (
        <View style={styles.statItem}>

            <Text style={styles.statLabel}>
                {label}
            </Text>

            <Text style={[
                styles.statValue,
                { color }
            ]}>
                {value}
            </Text>

            {timestamp && (
                <Text style={styles.statTimestamp}>
                    {timestamp}
                </Text>
            )}

        </View>
    );
}
const styles = StyleSheet.create({

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8EB",
        marginBottom: 20,
    },

    title: {
        fontSize: 20,
        fontWeight: "600",
        color: "#263A40",
        marginBottom: 12,
    },

    timestamp: {
        fontSize: 13,
        color: "#64748B",
    },

    selectedValue: {
        fontSize: 32,
        fontWeight: "600",
        marginTop: 4,
        marginBottom: 16,
    },
    scrollHint: {
        fontSize: 11,
        color: "#64748B",
        textAlign: "center",
        marginTop: 6,
        marginBottom: 12,
    },
    statsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: "#E2E8EB",
        paddingTop: 16,
    },

    statItem: {
        flex: 1,
        alignItems: "center",
        gap: 6,
    },

    statLabel: {
        fontSize: 13,
        color: "#64748B",
    },

    statValue: {
        fontSize: 18,
        fontWeight: "600",
    },

    emptyText: {
        textAlign: "center",
        color: "#64748B",
        paddingVertical: 60,
    },

    statTimestamp: {
    fontSize: 11,
    color: "#64748B",
    textAlign: "center",
    },

});