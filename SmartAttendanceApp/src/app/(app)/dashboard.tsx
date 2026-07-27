import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import StatCard from "../../components/StatCard";
import Filters from "../../components/Filters";
import Charts from "../../components/Charts";
import AttendanceTable from "../../components/AttendanceTable";
import { useAttendance } from "../../context/AttendanceContext";

export default function DashboardScreen() {
  const { totalPresents, records } = useAttendance();

  // Compute unique employee/candidate count
  const uniqueCandidatesCount = new Set(records.map(r => r.candidateId)).size;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Welcome 👋</Text>
          <Text style={styles.subtitle}>Smart Attendance Control Center</Text>
        </View>
        <View style={styles.badgeContainer}>
          <View style={styles.liveIndicator} />
          <Text style={styles.liveText}>LIVE MONITORING</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatCard title="Total Punches" value={totalPresents} backgroundColor="#3b82f6" />
        <StatCard title="Active Employees" value={uniqueCandidatesCount} backgroundColor="#10b981" />
        <StatCard title="System Status" value="Online" backgroundColor="#f59e0b" />
      </View>
      
      <Filters />
      
      <Charts />
      
      <AttendanceTable />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc", // Modern slate-50 light background
  },
  contentContainer: {
    padding: 32,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 32,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a", // Slate-900
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: "#64748b", // Slate-500
    fontWeight: "500",
  },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e0f2fe", // Light sky-100
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 9999,
    gap: 6,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#0284c7", // Sky-600
  },
  liveText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0284c7",
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 20,
    marginBottom: 24,
  },
});
