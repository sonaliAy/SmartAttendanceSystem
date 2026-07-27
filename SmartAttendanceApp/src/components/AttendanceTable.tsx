import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, useWindowDimensions } from "react-native";
import { useAttendance } from "../context/AttendanceContext";

export default function AttendanceTable() {
  const { width } = useWindowDimensions();
  const { records } = useAttendance();
  // Horizontal scroll on small screens
  const isSmallScreen = width < 768;

  const renderHeader = () => (
    <View style={styles.headerRow}>
      <Text style={[styles.headerCell, { flex: 1 }]}>ID</Text>
      <Text style={[styles.headerCell, { flex: 1.8 }]}>Candidate</Text>
      <Text style={[styles.headerCell, { flex: 1.8 }]}>Date</Text>
      <Text style={[styles.headerCell, { flex: 1.5 }]}>In Time</Text>
      <Text style={[styles.headerCell, { flex: 1.5 }]}>Out Time</Text>
      <Text style={[styles.headerCell, { flex: 1.5 }]}>Status</Text>
      <Text style={[styles.headerCell, { flex: 1.2 }]}>Location</Text>
    </View>
  );

  const getStatusStyle = (status: string) => {
    switch (status.toUpperCase()) {
      case "PRESENT":
      case "IN":
      case "SUCCESS":
        return { bg: "#ecfdf5", text: "#059669" };
      case "ABSENT":
        return { bg: "#fef2f2", text: "#dc2626" };
      default:
        return { bg: "#f1f5f9", text: "#475569" };
    }
  };

  const renderRow = ({ item }: { item: any }) => {
    const statusStyle = getStatusStyle(item.status);
    return (
      <View style={styles.row}>
        <Text style={[styles.cellText, { flex: 1, fontWeight: "600", color: "#64748b" }]}>{item.id}</Text>
        <Text style={[styles.cellText, { flex: 1.8, fontWeight: "600", color: "#0f172a" }]}>{item.candidateId}</Text>
        <Text style={[styles.cellText, { flex: 1.8 }]}>{item.date}</Text>
        <Text style={[styles.cellText, { flex: 1.5 }]}>{item.inTime}</Text>
        <Text style={[styles.cellText, { flex: 1.5 }]}>{item.outTime || "--:--:--"}</Text>
        <View style={[styles.cell, { flex: 1.5 }]}>
          <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.badgeText, { color: statusStyle.text }]}>{item.status}</Text>
          </View>
        </View>
        <View style={[styles.cell, { flex: 1.2 }]}>
          {item.location === "View" ? (
            <TouchableOpacity style={styles.linkButton}>
              <Text style={styles.linkText}>📍 View</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.cellText}>{item.location}</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📋 Attendance Records</Text>
      <View style={styles.tableCard}>
        {renderHeader()}
        <FlatList
          data={records}
          renderItem={renderRow}
          keyExtractor={(item) => item.id}
          scrollEnabled={false} // since it's likely inside a ScrollView
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    marginBottom: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    color: "#0f172a",
  },
  tableCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#f8fafc", // Light gray table header
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  headerCell: {
    color: "#475569",
    fontWeight: "700",
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: "#ffffff",
    alignItems: "center",
  },
  cell: {
    justifyContent: "center",
  },
  cellText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "500",
  },
  badge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  linkButton: {
    alignSelf: "flex-start",
  },
  linkText: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "600",
  },
});
