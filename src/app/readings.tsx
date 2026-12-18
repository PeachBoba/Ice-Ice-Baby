
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

//import { mockReadings } from "../data/mockReadings";
import {
  getHistoryReadings,
  StoredReading,
} from "../database/readingsDatabase";

import { useFocusEffect } from "expo-router";
import { useCallback, useEffect } from "react";
import { useSettings } from "../context/SettingsContext";

type HistoryRange = "All" | "Today" | "Week" | "Month";

const PAGE_SIZE = 30;

export default function ReadingHistory() {
  const { temperatureUnit } = useSettings();

  const [readings, setReadings] = useState<StoredReading[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [range, setRange] = useState<HistoryRange>("Today");

  const startTimestamp = useMemo(() => {
    const now = new Date();

    if (range === "All") return null;

    if (range === "Today") {
      now.setHours(0, 0, 0, 0);
    } else if (range === "Week") {
      now.setDate(now.getDate() - 7);
    } else if (range === "Month") {
      now.setMonth(now.getMonth() - 1);
    }

    return now.getTime();
  }, [range]);

  const loadReadings = useCallback(async () => {
    try {
      setLoading(true);

      const results = await getHistoryReadings(
        startTimestamp,
        PAGE_SIZE,
        0
      );

      setReadings(results);
      setHasMore(results.length === PAGE_SIZE);
    } catch (error) {
      console.error("Failed to load readings:", error);
    } finally {
      setLoading(false);
    }
  }, [startTimestamp]);

  useFocusEffect(
    useCallback(() => {
      loadReadings();
    }, [loadReadings])
  );

  const loadMore = async () => {
    if (loading || !hasMore) return;

    try {
      setLoading(true);

      const results = await getHistoryReadings(
        startTimestamp,
        PAGE_SIZE,
        readings.length
      );

      setReadings((current) => {
        const existingIds = new Set(
          current.map((reading) => reading.id)
        );

        const newReadings = results.filter(
          (reading) => !existingIds.has(reading.id)
        );

        return [...current, ...newReadings];
      });
      setHasMore(results.length === PAGE_SIZE);
    } catch (error) {
      console.error("Failed to load more readings:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatTemperature = (celsius: number) => {
    if (celsius === -30) {
      return "--";
    }
    const value =
      temperatureUnit === "F"
        ? (celsius * 9) / 5 + 32
        : celsius;
    return value.toFixed(1);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };
  const changeRange = (nextRange: HistoryRange) => {
    setRange(nextRange);
  };

  //   const changeRange = (nextRange: HistoryRange) => {
  //     setRange(nextRange);
  //     setVisibleCount(PAGE_SIZE);
  //   };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={26} color="#397A9B" />
        </Pressable>

        <Text style={styles.title}>Reading History</Text>
      </View>

      <View style={styles.filters}>
        {(["All", "Today", "Week", "Month"] as HistoryRange[]).map(
          (option) => (
            <Pressable
              key={option}
              onPress={() => changeRange(option)}
              style={[
                styles.filterButton,
                range === option && styles.activeFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  range === option && styles.activeFilterText,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          )
        )}
      </View>

      <Text style={styles.count}>
        {readings.length} readings loaded
      </Text>
      <View style={styles.tableHeader}>
        <Text style={[styles.column, styles.dateColumn]}>
          Date / Time
        </Text>

        <Text style={[styles.column, styles.valueColumn]}>
          Temp (°{temperatureUnit === "F" ? "F" : "C"})
        </Text>

        <Text style={[styles.column, styles.valueColumn]}>
          RH (%)
        </Text>
      </View>

      <FlatList
        data={readings}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.dateColumn}>
              <View style={styles.dateWithAlert}>
                <Text style={styles.dateText}>
                  {formatDate(item.timestamp)}
                </Text>

                {item.alertStatus > 0 && (
                  <Ionicons
                    name="warning-outline"
                    size={15}
                    color={
                      item.alertStatus === 2
                        ? "#B91C1C"
                        : "#D97706"
                    }
                    accessibilityLabel={
                      item.alertStatus === 2
                        ? "Elevated temperature and humidity"
                        : "Elevated humidity"
                    }
                  />
                )}
              </View>
              <Text style={styles.timeText}>
                {formatTime(item.timestamp)}
              </Text>
              {item.calibrationComplete === 0 && (
                <Text style={styles.calibrationText}>
                  Calibrating
                </Text>
              )}
            </View>

            <Text style={[styles.value, styles.valueColumn]}>
              {formatTemperature(item.temperature)}
            </Text>

            <Text style={[styles.value, styles.valueColumn]}>
              {item.humidity === -30
                ? "--"
                : item.humidity.toFixed(1)}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {loading ? "Loading readings..." : "No stored readings yet."}
          </Text>
        }
        ListFooterComponent={
          hasMore ? (
            <Pressable
              style={styles.loadMoreButton}
              onPress={loadMore}
              disabled={loading}
            >
              <Text style={styles.loadMoreText}>
                {loading ? "Loading..." : "Load More"}
              </Text>
            </Pressable>
          ) : undefined
        }
      />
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
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 12,
  },
  title: {
    fontSize: 23,
    fontWeight: "700",
    color: "#263A40",
  },
  filters: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 4,
    borderRadius: 12,
    backgroundColor: "#E5EEF1",
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
  },
  activeFilter: {
    backgroundColor: "#397A9B",
  },
  filterText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  activeFilterText: {
    color: "#FFFFFF",
  },
  count: {
    fontSize: 13,
    color: "#64748B",
    marginHorizontal: 20,
    marginBottom: 12,
  },
  tableHeader: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 13,
    backgroundColor: "#E5EEF1",
  },
  column: {
    fontSize: 12,
    fontWeight: "600",
    color: "#52636B",
  },
  dateColumn: {
    flex: 1.3,
  },
  valueColumn: {
    flex: 1,
    textAlign: "center",
  },
  listContent: {
    paddingBottom: 30,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8EB",
    backgroundColor: "#FFFFFF",
  },
  dateText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#263A40",
  },
  timeText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 3,
  },
  value: {
    fontSize: 14,
    fontWeight: "600",
    color: "#397A9B",
  },
  loadMoreButton: {
    alignSelf: "center",
    marginVertical: 20,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#E5EEF1",
  },
  loadMoreText: {
    color: "#397A9B",
    fontWeight: "600",
  },
  empty: {
    textAlign: "center",
    color: "#64748B",
    padding: 30,
  },
  dateWithAlert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  calibrationText: {
    fontSize: 10,
    color: "#B45309",
    marginTop: 3,
  },
});
