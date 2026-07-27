import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useAttendance } from "../../context/AttendanceContext";

export default function LeaveScreen() {
  const { myLeaves, applyLeave, candidateId } = useAttendance();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    leaveType: "Casual Leave",
    fromDate: "",
    toDate: "",
    reason: "",
    attachment: ""
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const calculateDays = (start: string, end: string) => {
    if (!start || !end) return 0;
    const d1 = new Date(start);
    const d2 = new Date(end);
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return 0;
    const diffTime = d2.getTime() - d1.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays > 0 ? diffDays : 0;
  };

  const totalDays = calculateDays(form.fromDate, form.toDate);

  const handleSubmit = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    if (!form.fromDate || !form.toDate || !form.reason) {
      setErrorMsg("Please fill all required fields");
      return;
    }
    if (totalDays <= 0) {
      setErrorMsg("To Date must be after From Date");
      return;
    }

    setLoading(true);
    try {
      await applyLeave({
        ...form,
        totalDays,
      });
      setSuccessMsg("Leave application submitted successfully!");
      setForm({ leaveType: "Casual Leave", fromDate: "", toDate: "", reason: "", attachment: "" });
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to submit leave");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    if (status === "Approved") return "#10b981"; // Green
    if (status === "Rejected") return "#ef4444"; // Red
    return "#f59e0b"; // Yellow
  };

  if (!candidateId) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Please login to access this page.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Apply for Leave</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Leave Request Form</Text>
        
        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
        {successMsg ? <Text style={styles.successText}>{successMsg}</Text> : null}

        <View style={styles.formGroup}>
          <Text style={styles.label}>Leave Type</Text>
          <TextInput 
            style={styles.input} 
            value={form.leaveType}
            onChangeText={(t) => setForm({...form, leaveType: t})}
            placeholder="e.g. Casual Leave, Sick Leave"
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>From Date (YYYY-MM-DD)</Text>
            <TextInput 
              style={styles.input} 
              value={form.fromDate}
              onChangeText={(t) => setForm({...form, fromDate: t})}
              placeholder="YYYY-MM-DD"
            />
          </View>
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>To Date (YYYY-MM-DD)</Text>
            <TextInput 
              style={styles.input} 
              value={form.toDate}
              onChangeText={(t) => setForm({...form, toDate: t})}
              placeholder="YYYY-MM-DD"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Total Days</Text>
          <TextInput 
            style={[styles.input, styles.disabledInput]} 
            value={totalDays.toString()}
            editable={false}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Reason</Text>
          <TextInput 
            style={[styles.input, styles.textArea]} 
            value={form.reason}
            onChangeText={(t) => setForm({...form, reason: t})}
            placeholder="Reason for leave"
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity 
          style={styles.submitBtn} 
          onPress={handleSubmit} 
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Submit Request</Text>}
        </TouchableOpacity>
      </View>

      <Text style={styles.pageTitle}>My Leave History</Text>
      
      <View style={styles.card}>
        {myLeaves.length === 0 ? (
          <Text style={{color: "#64748b"}}>No leave history found.</Text>
        ) : (
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, {flex: 2}]}>Type</Text>
              <Text style={[styles.th, {flex: 2}]}>Dates</Text>
              <Text style={[styles.th, {flex: 1}]}>Days</Text>
              <Text style={[styles.th, {flex: 2}]}>Status</Text>
            </View>
            {myLeaves.map((l) => (
              <View key={l.id} style={styles.tableRow}>
                <Text style={[styles.td, {flex: 2, fontWeight: "600"}]}>{l.leaveType}</Text>
                <Text style={[styles.td, {flex: 2, color: "#475569"}]}>{l.fromDate} to {l.toDate}</Text>
                <Text style={[styles.td, {flex: 1}]}>{l.totalDays}</Text>
                <View style={[styles.td, {flex: 2, alignItems: 'flex-start'}]}>
                  <View style={[styles.badge, { backgroundColor: getStatusColor(l.status) }]}>
                    <Text style={styles.badgeText}>{l.status}</Text>
                  </View>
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
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  pageTitle: { fontSize: 24, fontWeight: "800", color: "#0f172a", marginBottom: 20, marginTop: 10 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  cardTitle: { fontSize: 18, fontWeight: "700", color: "#1e293b", marginBottom: 16 },
  formGroup: { marginBottom: 16 },
  row: { flexDirection: "row", width: "100%" },
  label: { fontSize: 14, fontWeight: "600", color: "#475569", marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    backgroundColor: "#ffffff",
  },
  disabledInput: { backgroundColor: "#f1f5f9", color: "#94a3b8" },
  textArea: { height: 100, textAlignVertical: "top" },
  submitBtn: {
    backgroundColor: "#3b82f6",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  submitBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  errorText: { color: "#ef4444", marginBottom: 10, fontWeight: "500" },
  successText: { color: "#10b981", marginBottom: 10, fontWeight: "500" },
  table: { width: "100%" },
  tableHeader: { flexDirection: "row", borderBottomWidth: 2, borderBottomColor: "#e2e8f0", paddingBottom: 12, marginBottom: 12 },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#f1f5f9", paddingVertical: 12, alignItems: "center" },
  th: { fontSize: 14, fontWeight: "700", color: "#64748b" },
  td: { fontSize: 14, color: "#1e293b" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "700" }
});
