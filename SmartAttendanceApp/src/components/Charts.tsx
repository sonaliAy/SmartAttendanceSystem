import React from "react";
import { View, StyleSheet, Text, useWindowDimensions } from "react-native";
import { BarChart, LineChart } from "react-native-chart-kit";
import { useAttendance } from "../context/AttendanceContext";

export default function Charts() {
  const { width } = useWindowDimensions();
  const { records } = useAttendance();
  const chartWidth = width >= 768 ? (width - 250 - 100) / 2 : width - 60;

  // Extract unique dates for labels (max 7)
  const uniqueDates = Array.from(new Set(records.map(r => r.date))).slice(0, 7);
  // Default to some dates if records are empty
  const labels = uniqueDates.length > 0 ? uniqueDates.reverse() : ["1", "2", "3", "4", "5", "6", "7"];
  
  // Count presents per day
  const dataCounts = labels.map(label => {
    return records.filter(r => r.date === label).length > 0 ? 1 : 0; // Simple binary present/absent for chart
  });

  const barData = {
    labels,
    datasets: [{ data: dataCounts }],
  };

  const lineData = {
    labels,
    datasets: [{ data: dataCounts }],
  };

  const chartConfig = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    decimalPlaces: 0, // No decimals for count
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`, // Sleek Blue
    labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`, // Slate label
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "5",
      strokeWidth: "3",
      stroke: "#10b981", // Emerald stroke for line chart dots
    },
    propsForBackgroundLines: {
      strokeDasharray: "4", // Dashed background lines
      stroke: "rgba(226, 232, 240, 0.8)", // Slate-200 line
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>📊 Weekly Presents (Bar)</Text>
        <BarChart
          data={barData}
          width={chartWidth}
          height={220}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`, // Blue bars
          }}
          style={styles.chartStyle}
          showValuesOnTopOfBars={false}
          fromZero
        />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>📈 Attendance Trend (Line)</Text>
        <LineChart
          data={lineData}
          width={chartWidth}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`, // Emerald line
          }}
          bezier // Make line curve smoothly
          style={styles.chartStyle}
          fromZero
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 20,
  },
  chartCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    flex: 1,
    minWidth: 320,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 16,
    color: "#0f172a",
  },
  chartStyle: {
    borderRadius: 12,
    marginLeft: -10, // Adjust alignment
  },
});
