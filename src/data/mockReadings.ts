export type SensorReading = {
    timestamp: number;
    temperature: number;
    humidity: number;
};

export function generateMockReadings(): SensorReading[] {

    const readings: SensorReading[] = [];

    const now = Math.floor(Date.now() / 60000) * 60000;

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    let elapsed = 0;

    while (elapsed < 365 * day) {

        const timestamp = now - elapsed;

        const elapsedHours = elapsed / hour;

        const temperature =
            35 +
            Math.sin(elapsedHours / 5) * 1.2 +
            Math.random() * 0.6;

        const humidity =
            60 +
            Math.sin(elapsedHours / 5) * 12 +
            Math.random() * 5;

        readings.push({
            timestamp,
            temperature,
            humidity,
        });

        if (elapsed < day) {
            elapsed += minute;
        } else if (elapsed < 7 * day) {
            elapsed += 5 * minute;
        } else {
            elapsed += hour;
        }
    }

    return readings.reverse();
}

export const mockReadings = generateMockReadings();