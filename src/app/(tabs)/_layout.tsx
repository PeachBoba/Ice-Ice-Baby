import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Pressable, StyleSheet } from "react-native";

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarActiveTintColor: "#397A9B",
                tabBarInactiveTintColor: "#86949C",
                tabBarStyle: styles.navbar,

                tabBarButton: (props) => (
                    <Pressable
                        style={props.style}
                        onPress={props.onPress}
                        onLongPress={props.onLongPress}
                        accessibilityRole="tab"
                        accessibilityLabel={props.accessibilityLabel}
                        accessibilityState={props.accessibilityState}
                    >
                        {props.children}
                    </Pressable>
                ),
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Home",
                    tabBarIcon: ({ color }) => (
                        <Ionicons
                            name="home-outline"
                            size={26}
                            color={typeof color === "string" ? color : "#86949C"}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="devices"
                options={{
                    title: "Devices",
                    tabBarIcon: ({ color }) => (
                        <Ionicons
                            name="bluetooth-outline"
                            size={26}
                            color={typeof color === "string" ? color : "#86949C"}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="activity"
                options={{
                    title: "Activity",
                    tabBarIcon: ({ color }) => (
                        <Ionicons
                            name="pulse-outline"
                            size={26}
                            color={typeof color === "string" ? color : "#86949C"}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    navbar: {
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#E2E8EB",
        paddingTop: 8,
    },
});
