
import * as SQLite from "expo-sqlite";

export type StoredReading = {
  id: number;
  timestamp: number;
  humidity: number;
  temperature: number;
  alertStatus: 0 | 1 | 2;
  calibrationComplete: 0 | 1;
};

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initializationPromise: Promise<void> | null = null;

export async function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(
      "iceicebaby_v2.db"
    ).catch((error) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

export async function initializeDatabase() {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      const db = await getDatabase();
      await db.execAsync(`
        PRAGMA journal_mode = WAL;

        CREATE TABLE IF NOT EXISTS readings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          timestamp INTEGER NOT NULL,
          temperature REAL NOT NULL,
          humidity REAL NOT NULL,
          alert_status INTEGER NOT NULL DEFAULT 0
          CHECK (alert_status IN (0, 1, 2)),
          calibration_complete INTEGER NOT NULL DEFAULT 0
          CHECK (calibration_complete IN (0, 1))
        );

        CREATE INDEX IF NOT EXISTS idx_readings_timestamp
        ON readings(timestamp);
      `);
    })().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }
  return initializationPromise;
}

export async function saveReading(
  timestamp: number,
  temperature: number,
  humidity: number,
  alertStatus: 0 | 1 | 2,
  calibrationComplete: boolean
) {
  await initializeDatabase();

  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO readings
      (timestamp, temperature, humidity, alert_status, calibration_complete)
     VALUES (?, ?, ?, ?, ?)`,
    [
      timestamp,
      temperature,
      humidity,
      alertStatus,
      calibrationComplete ? 1 : 0,
    ]
  );
}

export async function getRecentReadings(
  limit: number = 30,
  offset: number = 0
): Promise<StoredReading[]> {
  await initializeDatabase();
  const db = await getDatabase();
  return db.getAllAsync<StoredReading>(
    `SELECT
       id,
       timestamp,
       temperature,
       humidity,
       alert_status AS alertStatus,
       calibration_complete AS calibrationComplete
     FROM readings
     ORDER BY timestamp DESC, id DESC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );
}

export async function getReadingsInRange(
  startTimestamp: number,
  endTimestamp: number
): Promise<StoredReading[]> {
  await initializeDatabase();
  const db = await getDatabase();
  return db.getAllAsync<StoredReading>(
    `SELECT
       id,
       timestamp,
       temperature,
       humidity,
       alert_status AS alertStatus,
       calibration_complete AS calibrationComplete
     FROM readings
     WHERE timestamp >= ? AND timestamp < ?
     ORDER BY timestamp ASC, id ASC`,
    [startTimestamp, endTimestamp]
  );
}

export async function getHistoryReadings(
  startTimestamp: number | null,
  limit: number = 30,
  offset: number = 0
): Promise<StoredReading[]> {
  await initializeDatabase();
  const db = await getDatabase();
  if (startTimestamp === null) {
    return db.getAllAsync<StoredReading>(
      `SELECT
         id,
         timestamp,
         temperature,
         humidity,
         alert_status AS alertStatus,
         calibration_complete AS calibrationComplete
       FROM readings
       ORDER BY timestamp DESC, id DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );
  }

  return db.getAllAsync<StoredReading>(
    `SELECT
       id,
       timestamp,
       temperature,
       humidity,
       alert_status AS alertStatus,
       calibration_complete AS calibrationComplete
     FROM readings
     WHERE timestamp >= ?
     ORDER BY timestamp DESC, id DESC
     LIMIT ? OFFSET ?`,
    [startTimestamp, limit, offset]
  );
}