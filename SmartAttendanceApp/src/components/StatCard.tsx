import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface StatCardProps {
  title: string;
  value: string | number;
  backgroundColor?: string;
}

export default function StatCard({
  title,
  value,
  backgroundColor = "#3b82f6", // Default soft blue
}: StatCardProps) {
  // Map some default background colors to sleek gradient-like soft colors
  let cardBg = "#ffffff";
  let accentColor = backgroundColor;
  let textColor = "#1e293b";
  let subTextColor = "#64748b";

  return (
    <View style={[styles.card, { borderLeftColor: accentColor }]}>
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{title}</Text>
        <View style={[styles.iconDot, { backgroundColor: accentColor }]} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.footerText}>✨ Updated in real-time</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 16,
    width: "100%",
    maxWidth: 350,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderLeftWidth: 6,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    color: "#64748b",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  iconDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  value: {
    color: "#0f172a",
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  footerText: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 8,
    fontWeight: "500",
  },
});
