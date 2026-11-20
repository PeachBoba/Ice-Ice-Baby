export type SensorReading = {
    timestamp: number;
    temperature: number;
    humidity: number;
};

export function generateMockReadings(): SensorReading[] {

    const readings: SensorReading[] = [];
    const now = Date.now();

    const hour = 60 * 60 * 1000;

    const totalHours = 365 * 24;

    for (let i = totalHours - 1; i >= 0; i--) {

        const timestamp = now - i * hour;

        const temperature =
            35 + Math.sin(i / 5) * 1.2
            + Math.random() * 0.6;

        const humidity =
            60 + Math.sin(i / 5) * 12
            + Math.random() * 5;

        readings.push({
            timestamp,
            temperature,
            humidity,
        });
    }

    return readings;
}

export const mockReadings = generateMockReadings();