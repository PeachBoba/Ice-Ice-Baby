import { StyleSheet, Text, View } from "react-native";

export default function DevicesPage() {
    return (
        <View style={styles.container}>
            <Text>Devices Page</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
});