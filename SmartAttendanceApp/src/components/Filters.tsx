import React from "react";
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from "react-native";

export default function Filters() {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Employee ID"
        placeholderTextColor="#6c757d"
      />
      
      {/* Keeping simple TextInput for dropdown for now without external libs */}
      <TextInput
        style={styles.input}
        placeholder="Select Month"
        placeholderTextColor="#6c757d"
        editable={false} // Simulating a dropdown
      />

      <TouchableOpacity style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>Apply Filters</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.outlineButton}>
        <Text style={styles.outlineButtonText}>Export to CSV</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginBottom: 20,
    gap: 15, // Space between elements
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#dee2e6",
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 15,
    minWidth: 180,
    fontSize: 14,
  },
  primaryButton: {
    backgroundColor: "#0d6efd",
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 20,
    minWidth: 150,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 14,
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#198754",
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 20,
    minWidth: 150,
    alignItems: "center",
  },
  outlineButtonText: {
    color: "#198754",
    fontWeight: "500",
    fontSize: 14,
  },
});
