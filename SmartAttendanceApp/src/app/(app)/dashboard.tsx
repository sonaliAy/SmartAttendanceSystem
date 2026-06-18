import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import StatCard from "../../components/StatCard";
import Filters from "../../components/Filters";
import Charts from "../../components/Charts";
import AttendanceTable from "../../components/AttendanceTable";
import { useAttendance } from "../../context/AttendanceContext";

export default function DashboardScreen() {
  const { totalPresents } = useAttendance();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome to Codevocado Attendance System</Text>
        <Text style={styles.subtitle}>Dashboard Overview</Text>
      </View>

      <StatCard title="Total Presents" value={totalPresents} backgroundColor="#198754" />
      
      <Filters />
      
      <Charts />
      
      <AttendanceTable />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA", // Light background matching design
  },
  contentContainer: {
    padding: 30, // Plenty of padding for desktop layout
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: "#6c757d",
  },
});
