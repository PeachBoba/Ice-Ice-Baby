
import * as SQLite from "expo-sqlite";

export type StoredReading = {
  id: number;
  timestamp: number;
  temperature: number;
  humidity: number;
  thresholdCrossed: number;
};

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(
      "iceicebaby.db"
    ).catch((error) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

export async function initializeDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp INTEGER NOT NULL,
      temperature REAL NOT NULL,
      humidity REAL NOT NULL,
      threshold_crossed INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_readings_timestamp
    ON readings(timestamp);
  `);
}

export async function saveReading(
  timestamp: number,
  temperature: number,
  humidity: number,
  thresholdCrossed: boolean
) {
  const db = await getDatabase();

  await db.runAsync(
    `INSERT INTO readings
      (timestamp, temperature, humidity, threshold_crossed)
     VALUES (?, ?, ?, ?)`,
    [
      timestamp,
      temperature,
      humidity,
      thresholdCrossed ? 1 : 0,
    ]
  );
}

export async function getRecentReadings(
  limit: number = 30,
  offset: number = 0
): Promise<StoredReading[]> {
  const db = await getDatabase();

  return db.getAllAsync<StoredReading>(
    `SELECT
       id,
       timestamp,
       temperature,
       humidity,
       threshold_crossed AS thresholdCrossed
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
  const db = await getDatabase();

  return db.getAllAsync<StoredReading>(
    `SELECT
       id,
       timestamp,
       temperature,
       humidity,
       threshold_crossed AS thresholdCrossed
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
  const db = await getDatabase();

  if (startTimestamp === null) {
    return db.getAllAsync<StoredReading>(
      `SELECT
         id,
         timestamp,
         temperature,
         humidity,
         threshold_crossed AS thresholdCrossed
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
       threshold_crossed AS thresholdCrossed
     FROM readings
     WHERE timestamp >= ?
     ORDER BY timestamp DESC, id DESC
     LIMIT ? OFFSET ?`,
    [startTimestamp, limit, offset]
  );
}