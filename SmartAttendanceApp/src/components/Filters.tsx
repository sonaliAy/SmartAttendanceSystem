import React from "react";
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from "react-native";

export default function Filters() {
  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <Text style={styles.label}>Search Candidate</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Candidate ID"
          placeholderTextColor="#94a3b8"
        />
      </View>
      
      <View style={styles.inputWrapper}>
        <Text style={styles.label}>Select Month</Text>
        <TextInput
          style={styles.input}
          placeholder="All Months"
          placeholderTextColor="#94a3b8"
          editable={false} // Simulating a dropdown
        />
      </View>

      <View style={styles.buttonGroup}>
        <TouchableOpacity style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>🔍 Apply Filters</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.outlineButton}>
          <Text style={styles.outlineButtonText}>📤 Export CSV</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-end",
    marginBottom: 24,
    gap: 20,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  inputWrapper: {
    flexDirection: "column",
    gap: 8,
    flex: 1,
    minWidth: 200,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "500",
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 22,
    minWidth: 140,
    alignItems: "center",
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  outlineButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 22,
    minWidth: 140,
    alignItems: "center",
  },
  outlineButtonText: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 14,
  },
});
