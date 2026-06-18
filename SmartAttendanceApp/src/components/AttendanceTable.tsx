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
      <Text style={[styles.headerCell, { flex: 1.5 }]}>Candidate ID</Text>
      <Text style={[styles.headerCell, { flex: 1.5 }]}>Date</Text>
      <Text style={[styles.headerCell, { flex: 1.5 }]}>In Time</Text>
      <Text style={[styles.headerCell, { flex: 1.5 }]}>Out Time</Text>
      <Text style={[styles.headerCell, { flex: 1 }]}>Status</Text>
      <Text style={[styles.headerCell, { flex: 1 }]}>Location</Text>
    </View>
  );

  const renderRow = ({ item }: { item: any }) => (
    <View style={styles.row}>
      <Text style={[styles.cell, { flex: 1 }]}>{item.id}</Text>
      <Text style={[styles.cell, { flex: 1.5 }]}>{item.candidateId}</Text>
      <Text style={[styles.cell, { flex: 1.5 }]}>{item.date}</Text>
      <Text style={[styles.cell, { flex: 1.5 }]}>{item.inTime}</Text>
      <Text style={[styles.cell, { flex: 1.5 }]}>{item.outTime || "--:--:--"}</Text>
      <Text style={[styles.cell, { flex: 1 }]}>{item.status}</Text>
      <View style={[styles.cell, { flex: 1 }]}>
        {item.location === "View" ? (
          <TouchableOpacity>
            <Text style={styles.linkText}>View</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.cellText}>{item.location}</Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Attendance Table</Text>
      <View style={styles.tableContainer}>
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
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  tableContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e9ecef",
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#212529", // Dark header from design
    paddingVertical: 12,
    paddingHorizontal: 15,
  },
  headerCell: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
  },
  cell: {
    justifyContent: "center",
  },
  cellText: {
    color: "#495057",
    fontSize: 14,
  },
  linkText: {
    color: "#0d6efd", // Blue link
    fontSize: 14,
    textDecorationLine: "underline",
  },
});
