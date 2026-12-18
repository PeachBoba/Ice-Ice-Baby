import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export async function initializeNotifications() {
    if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync(
            "wearable-alerts",
            {
                name: "Wearable Alerts",
                importance: Notifications.AndroidImportance.HIGH,
            }
        );
    }

    const existing =
        await Notifications.getPermissionsAsync();

    if (!existing.granted) {
        const result =
            await Notifications.requestPermissionsAsync();

        return result.granted;
    }
    return true;
}

export async function sendNotification(
    title: string,
    body: string
) {
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title,
                body,
                sound: "default",
            },
            trigger: null,
        });
    } catch (error) {
        console.log("Notification error:", error);
    }
}