import {
    createContext,
    useContext,
    useState,
    ReactNode,
} from "react";

type TemperatureUnit = "C" | "F";

type SettingsContextType = {
    temperatureUnit: TemperatureUnit;
    setTemperatureUnit: (value: TemperatureUnit) => void;

    temperatureAlerts: boolean;
    setTemperatureAlerts: (value: boolean) => void;

    humidityAlerts: boolean;
    setHumidityAlerts: (value: boolean) => void;

    disconnectAlerts: boolean;
    setDisconnectAlerts: (value: boolean) => void;

    notificationSound: boolean;
    setNotificationSound: (value: boolean) => void;

    vibration: boolean;
    setVibration: (value: boolean) => void;
};

const SettingsContext =
    createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [temperatureUnit, setTemperatureUnit] =
        useState<TemperatureUnit>("C");

    const [temperatureAlerts, setTemperatureAlerts] =
        useState(true);

    const [humidityAlerts, setHumidityAlerts] =
        useState(true);

    const [disconnectAlerts, setDisconnectAlerts] =
        useState(true);

    const [notificationSound, setNotificationSound] =
        useState(true);

    const [vibration, setVibration] =
        useState(true);

    return (
        <SettingsContext.Provider
            value={{
                temperatureUnit,
                setTemperatureUnit,
                temperatureAlerts,
                setTemperatureAlerts,
                humidityAlerts,
                setHumidityAlerts,
                disconnectAlerts,
                setDisconnectAlerts,
                notificationSound,
                setNotificationSound,
                vibration,
                setVibration,
            }}
        >
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);

    if (context === undefined) {
        throw new Error(
            "useSettings must be used within SettingsProvider"
        );
    }

    return context;
}
