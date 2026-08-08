import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useAttendance } from "../../context/AttendanceContext";

export default function AdminLeaveScreen() {
  const { allLeaves, fetchAllLeaves, updateLeaveStatus } = useAttendance();
  const [loadingId, setLoadingId] = useState<number | null>(null);

  useEffect(() => {
    fetchAllLeaves();
  }, []);

  const handleAction = async (id: number, status: string) => {
    const confirmAction = () => {
      setLoadingId(id);
      updateLeaveStatus(id, status)
        .catch(() => alert("Failed to update status"))
        .finally(() => setLoadingId(null));
    };

    if (typeof window !== 'undefined' && window.confirm) {
      if (window.confirm(`Are you sure you want to ${status} this leave?`)) {
        confirmAction();
      }
    } else {
      Alert.alert(
        "Confirm",
        `Are you sure you want to ${status} this leave?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Yes", onPress: confirmAction }
        ]
      );
    }
  };

  const getStatusColor = (status: string) => {
    if (status === "Approved") return "#10b981";
    if (status === "Rejected") return "#ef4444";
    return "#f59e0b";
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Text style={styles.pageTitle}>Manage Leaves</Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={fetchAllLeaves}>
          <Text style={styles.refreshText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        {allLeaves.length === 0 ? (
          <Text style={{color: "#64748b"}}>No leave requests found.</Text>
        ) : (
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, {flex: 2}]}>Employee</Text>
              <Text style={[styles.th, {flex: 2}]}>Type</Text>
              <Text style={[styles.th, {flex: 2}]}>Dates</Text>
              <Text style={[styles.th, {flex: 2}]}>Approver</Text>
              <Text style={[styles.th, {flex: 2}]}>Reason</Text>
              <Text style={[styles.th, {flex: 1}]}>Status</Text>
              <Text style={[styles.th, {flex: 2, textAlign: 'center'}]}>Actions</Text>
            </View>
            
            {allLeaves.map((l) => (
              <View key={l.id} style={styles.tableRow}>
                <Text style={[styles.td, {flex: 2, fontWeight: "700"}]}>ID: {l.employeeId}</Text>
                <Text style={[styles.td, {flex: 2}]}>{l.leaveType}</Text>
                <Text style={[styles.td, {flex: 2, fontSize: 12}]}>{l.fromDate} to {l.toDate} ({l.totalDays}d)</Text>
                <Text style={[styles.td, {flex: 2, fontSize: 12, fontWeight: "600", color: "#3b82f6"}]}>{l.approverName || 'Any'}</Text>
                <Text style={[styles.td, {flex: 2, fontSize: 13, color: "#64748b"}]} numberOfLines={2}>{l.reason}</Text>
                
                <View style={[styles.td, {flex: 1, alignItems: 'flex-start'}]}>
                  <View style={[styles.badge, { backgroundColor: getStatusColor(l.status) }]}>
                    <Text style={styles.badgeText}>{l.status}</Text>
                  </View>
                </View>

                <View style={[styles.td, {flex: 2, flexDirection: 'row', justifyContent: 'center', gap: 8}]}>
                  {loadingId === l.id ? (
                    <ActivityIndicator color="#3b82f6" />
                  ) : l.status === "Pending" ? (
                    <>
                      <TouchableOpacity 
                        style={[styles.actionBtn, {backgroundColor: "#10b981"}]}
                        onPress={() => handleAction(l.id, "Approved")}
                      >
                        <Text style={styles.actionText}>Approve</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.actionBtn, {backgroundColor: "#ef4444"}]}
                        onPress={() => handleAction(l.id, "Rejected")}
                      >
                        <Text style={styles.actionText}>Reject</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <Text style={{color: "#94a3b8", fontSize: 12, fontStyle: "italic"}}>Processed</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  content: { padding: 32 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  pageTitle: { fontSize: 24, fontWeight: "800", color: "#0f172a" },
  refreshBtn: { backgroundColor: "#e2e8f0", paddingVertical: 8, paddingHorizontal: 16, borderRadius: 6 },
  refreshText: { color: "#334155", fontWeight: "600", fontSize: 14 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  table: { width: "100%" },
  tableHeader: { flexDirection: "row", borderBottomWidth: 2, borderBottomColor: "#e2e8f0", paddingBottom: 12, marginBottom: 12 },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#f1f5f9", paddingVertical: 16, alignItems: "center" },
  th: { fontSize: 14, fontWeight: "700", color: "#64748b" },
  td: { fontSize: 14, color: "#1e293b", paddingRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  actionBtn: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6 },
  actionText: { color: "#fff", fontSize: 12, fontWeight: "700" }
});
