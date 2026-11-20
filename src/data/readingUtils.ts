import type { SensorReading } from "./mockReadings";

export type TimeRange =
    "Hour" | "Day" | "Week" | "Month" | "Year";

export type Metric =
    "temperature" | "humidity";

export function filterReadings(
    readings: SensorReading[],
    range: TimeRange
): SensorReading[] {

    const now = new Date();
    const start = new Date(now);

    switch (range) {

        case "Hour":
            start.setTime(now.getTime() - 60 * 60 * 1000);
            break;

        case "Day":
            start.setHours(0, 0, 0, 0);
            break;

        case "Week":
            start.setDate(start.getDate() - 6);
            start.setHours(0, 0, 0, 0);
            break;

        case "Month":
            start.setDate(1);
            start.setHours(0, 0, 0, 0);
            break;

        case "Year":
            start.setMonth(0, 1);
            start.setHours(0, 0, 0, 0);
            break;
    }

    return readings.filter(
        reading =>
            reading.timestamp >= start.getTime() &&
            reading.timestamp <= now.getTime()
    );
}
export function calculateStats(
    readings: SensorReading[],
    metric: Metric
) {

    if (readings.length === 0) {
        return null;
    }

    let highReading = readings[0];
    let lowReading = readings[0];

    let sum = 0;

    for (const reading of readings) {

        if (reading[metric] > highReading[metric]) {
            highReading = reading;
        }

        if (reading[metric] < lowReading[metric]) {
            lowReading = reading;
        }

        sum += reading[metric];
    }

    return {
        high: highReading[metric],
        highTimestamp: highReading.timestamp,

        average: sum / readings.length,

        low: lowReading[metric],
        lowTimestamp: lowReading.timestamp,
    };
}
export function aggregateReadings(
    readings: SensorReading[],
    range: TimeRange
): SensorReading[] {

    // Hour view displays individual readings
    if (range === "Hour") {
        return [...readings].sort(
            (a, b) => a.timestamp - b.timestamp
        );
    }

    const groups = new Map<number, SensorReading[]>();

    for (const reading of readings) {

        const date = new Date(reading.timestamp);

        switch (range) {

            case "Day":
                date.setMinutes(
                    Math.floor(date.getMinutes() / 15) * 15,
                    0,
                    0
                );
                break;

            case "Week":
            case "Month":
                date.setHours(0, 0, 0, 0);
                break;

            case "Year":
                date.setDate(1);
                date.setHours(0, 0, 0, 0);
                break;
        }

        const key = date.getTime();

        if (!groups.has(key)) {
            groups.set(key, []);
        }

        groups.get(key)!.push(reading);
    }

    return Array.from(groups.entries())
        .map(([timestamp, group]) => ({

            timestamp,

            temperature:
                group.reduce(
                    (sum, r) => sum + r.temperature, 0
                ) / group.length,

            humidity:
                group.reduce(
                    (sum, r) => sum + r.humidity, 0
                ) / group.length,

        }))
        .sort((a, b) => a.timestamp - b.timestamp);
}