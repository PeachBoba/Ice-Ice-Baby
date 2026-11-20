import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import TemperatureGauge from "../../components/TemperatureGauge";

export default function HomePage() {

    // Temporary values for interface testing
    const [isConnected, setIsConnected] = useState(true);
    const [temperature, setTemperature] = useState(35.4);
    const [humidity, setHumidity] = useState(62);

    return (
        <SafeAreaView style={styles.container}>

            {/* HEADER */}
            <View style={styles.header}>
                <Text style={styles.appName}>
                    Ice Ice Baby
                </Text>

                <Pressable
                    onPress={() => router.push("/settings")}
                    hitSlop={10}
                    accessibilityLabel="Settings"
                    accessibilityRole="button"
                    style={({ pressed }) => ({
                        opacity: pressed ? 0.5 : 1,
                    })}
                >
                    <Ionicons
                        name="settings-outline"
                        size={28}
                        color="#263A40"
                    />
                </Pressable>
            </View>

            {/* CONNECTION STATUS */}
            <View style={styles.statusContainer}>
                <View
                    style={[
                        styles.statusDot,
                        {
                            backgroundColor: isConnected
                                ? "#57A989"
                                : "#9CA3AF",
                        },
                    ]}
                />

                <Text style={styles.statusText}>
                    {isConnected
                        ? "Device Connected"
                        : "Disconnected"}
                </Text>
            </View>

            {/* MAIN CONTENT */}
            <View style={styles.content}>

                {isConnected ? (

                    // CONNECTED MODE
                    <View style={styles.connectedContent}>

                        <TemperatureGauge
                            temperature={temperature}
                        />

                        <View style={styles.humidityContainer}>
                            <Ionicons
                                name="water-outline"
                                size={30}
                                color="#397A9B"
                            />

                            <Text style={styles.humidityValue}>
                                {humidity}% RH
                            </Text>
                        </View>

                        <Text style={styles.secondaryText}>
                            Relative Humidity
                        </Text>

                        <Text style={styles.updateText}>
                            Simulated reading
                        </Text>

                    </View>

                ) : (

                    // DISCONNECTED MODE
                    <View style={styles.disconnectedContent}>

                        <Image
                            source={require(
                                "../../../assets/images/logo.png"
                            )}
                            style={styles.logo}
                            resizeMode="contain"
                        />

                        <Text style={styles.heading}>
                            No Device Connected
                        </Text>

                        <Text style={styles.description}>
                            Connect your monitor to view
                            live temperature and humidity readings.
                        </Text>

                        <Pressable
                            onPress={() => router.push("/devices")}
                            style={({ pressed }) => [
                                styles.connectButton,
                                { opacity: pressed ? 0.6 : 1 },
                            ]}
                        >
                            <Ionicons
                                name="bluetooth-outline"
                                size={20}
                                color="#FFFFFF"
                            />

                            <Text style={styles.buttonText}>
                                Connect Device
                            </Text>
                        </Pressable>

                    </View>
                )}

            </View>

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
        justifyContent: "space-between",
        paddingHorizontal: 24,
        paddingVertical: 16,
    },

    appName: {
        fontSize: 22,
        fontWeight: "600",
        color: "#263A40",
    },

    statusContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
    },

    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },

    statusText: {
        fontSize: 13,
        color: "#64748B",
    },

    content: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
    },

    connectedContent: {
        alignItems: "center",
        gap: 8,
    },

    disconnectedContent: {
        alignItems: "center",
        width: "100%",
        gap: 16,
    },

    logo: {
        width: 180,
        height: 180,
    },

    heading: {
        fontSize: 22,
        fontWeight: "600",
        color: "#263A40",
        textAlign: "center",
    },

    description: {
        fontSize: 15,
        color: "#64748B",
        textAlign: "center",
        maxWidth: 280,
        lineHeight: 22,
    },

    connectButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#397A9B",
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
        marginTop: 8,
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "500",
    },

    humidityContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 16,
    },

    humidityValue: {
        fontSize: 32,
        fontWeight: "600",
        color: "#263A40",
    },

    secondaryText: {
        fontSize: 14,
        color: "#64748B",
    },

    updateText: {
        fontSize: 12,
        color: "#94A3B8",
        marginTop: 12,
    },
});
// import * as Device from 'expo-device';
// import { Platform, StyleSheet } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// import { AnimatedIcon } from '@/components/animated-icon';
// import { HintRow } from '@/components/hint-row';
// import { ThemedText } from '@/components/themed-text';
// import { ThemedView } from '@/components/themed-view';
// import { WebBadge } from '@/components/web-badge';
// import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

// function getDevMenuHint() {
//   if (Platform.OS === 'web') {
//     return <ThemedText type="small">use browser devtools</ThemedText>;
//   }
//   if (Device.isDevice) {
//     return (
//       <ThemedText type="small">
//         shake device or press <ThemedText type="code">m</ThemedText> in terminal
//       </ThemedText>
//     );
//   }
//   const shortcut = Platform.OS === 'android' ? 'cmd+m (or ctrl+m)' : 'cmd+d';
//   return (
//     <ThemedText type="small">
//       press <ThemedText type="code">{shortcut}</ThemedText>
//     </ThemedText>
//   );
// }

// export default function HomeScreen() {
//   return (
//     <ThemedView style={styles.container}>
//       <SafeAreaView style={styles.safeArea}>
//         <ThemedView style={styles.heroSection}>
//           <AnimatedIcon />
//           <ThemedText type="title" style={styles.title}>
//             Welcome to&nbsp;Expo
//           </ThemedText>
//         </ThemedView>

//         <ThemedText type="code" style={styles.code}>
//           get started
//         </ThemedText>

//         <ThemedView type="backgroundElement" style={styles.stepContainer}>
//           <HintRow
//             title="Try editing"
//             hint={<ThemedText type="code">src/app/index.tsx</ThemedText>}
//           />
//           <HintRow title="Dev tools" hint={getDevMenuHint()} />
//           <HintRow
//             title="Fresh start"
//             hint={<ThemedText type="code">npm run reset-project</ThemedText>}
//           />
//         </ThemedView>

//         {Platform.OS === 'web' && <WebBadge />}
//       </SafeAreaView>
//     </ThemedView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     flexDirection: 'row',
//   },
//   safeArea: {
//     flex: 1,
//     paddingHorizontal: Spacing.four,
//     alignItems: 'center',
//     gap: Spacing.three,
//     paddingBottom: BottomTabInset + Spacing.three,
//     maxWidth: MaxContentWidth,
//   },
//   heroSection: {
//     alignItems: 'center',
//     justifyContent: 'center',
//     flex: 1,
//     paddingHorizontal: Spacing.four,
//     gap: Spacing.four,
//   },
//   title: {
//     textAlign: 'center',
//   },
//   code: {
//     textTransform: 'uppercase',
//   },
//   stepContainer: {
//     gap: Spacing.three,
//     alignSelf: 'stretch',
//     paddingHorizontal: Spacing.three,
//     paddingVertical: Spacing.four,
//     borderRadius: Spacing.four,
//   },
// });
