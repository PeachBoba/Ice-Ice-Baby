import { Stack } from "expo-router";
import { BluetoothProvider } from "@/context/BluetoothContext";
import { SettingsProvider } from "../context/SettingsContext";
import { useEffect } from "react";
import { initializeDatabase } from "../database/readingsDatabase";
import { saveReading } from "../database/readingsDatabase";
import { getRecentReadings } from "../database/readingsDatabase";


export default function RootLayout() {
    // useEffect(() => {initializeDatabase().catch((error) => {
    // console.error("Database initialization failed:", error);});}, []);
    useEffect(() => {
        async function testDatabase() {
            try {
            await initializeDatabase();

            // await saveReading(
            //     Date.now(),
            //     35.5,
            //     62.0,
            //     false
            // );

            // const readings = await getRecentReadings();

            //console.log("SQLite test readings:", readings);
            } catch (error) {
            console.error("SQLite test failed:", error);
            }
        }

        testDatabase();
    }, []);
    return (
        <SettingsProvider>
            <BluetoothProvider>
                <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="settings" />
                </Stack>
            </BluetoothProvider>
        </SettingsProvider>
    );
}

