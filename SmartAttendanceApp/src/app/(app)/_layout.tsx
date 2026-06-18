import { Slot } from "expo-router";
import { View, StyleSheet, Platform, useWindowDimensions } from "react-native";
import Sidebar from "../../components/Sidebar";

export default function AppLayout() {
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768; // Simple breakpoint for web/desktop

  return (
    <View style={styles.container}>
      {isLargeScreen && <Sidebar />}
      <View style={styles.content}>
        <Slot />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
  },
  content: {
    flex: 1,
    // Add overflow hidden or ScrollView depending on nested content
  },
});
