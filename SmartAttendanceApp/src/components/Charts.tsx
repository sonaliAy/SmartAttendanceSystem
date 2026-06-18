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
    decimalPlaces: 2,
    color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(100, 100, 100, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "4",
      strokeWidth: "2",
      stroke: "#28a745", // Green dot stroke to match design
    },
    propsForBackgroundLines: {
      strokeDasharray: "", // Solid background lines
      stroke: "rgba(0,0,0,0.1)",
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Attendance Bar Chart</Text>
        <BarChart
          data={barData}
          width={chartWidth}
          height={220}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`, // Blue bars
          }}
          style={styles.chartStyle}
          showValuesOnTopOfBars={false}
          fromZero
        />
      </View>

      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Attendance Line Chart</Text>
        <LineChart
          data={lineData}
          width={chartWidth}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(40, 167, 69, ${opacity})`, // Green line
          }}
          bezier={false}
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
    marginBottom: 20,
  },
  chartContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
    // Add simple shadow for better look
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  chartStyle: {
    borderRadius: 8,
  },
});
