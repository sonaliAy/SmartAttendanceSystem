import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { router, usePathname } from "expo-router";
import { useAttendance } from "../context/AttendanceContext";

export default function Sidebar() {
  const pathname = usePathname();
  const { logout, candidateId } = useAttendance();

  const isAdmin = candidateId === 'praveen' || candidateId === 'vanshit' || candidateId === 'ceo' || candidateId === 'hr';

  const menuItems = [
    { label: "🏠  Dashboard", route: "/dashboard" },
    { label: "📝  Apply Leave", route: "/leave" },
    ...(isAdmin ? [{ label: "📋  Manage Leaves", route: "/admin-leave" }] : []),
    { label: "📷  Face Update", route: "/face-update" },
    { label: "📊  Smarter Attendance", route: "/smarter-attendance" },
    { label: "🤳  Selfie Attendance", route: "/selfie-attendance" },
  ];

  return (
    <View style={styles.sidebar}>
      <View style={styles.brandWrapper}>
        <Text style={styles.brand}>Smart Attendance  </Text>
        <Text style={styles.brandSub}>Attendance Portal</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.menu}>
        {menuItems.map((item, index) => {
          const isActive = pathname === item.route;
          return (
            <Pressable
              key={index}
              style={({ pressed }) => [
                styles.menuItem,
                isActive && styles.activeMenuItem,
                pressed && styles.pressedMenuItem,
              ]}
              onPress={() => router.push(item.route as any)}
            >
              <Text style={[styles.menuText, isActive && styles.activeMenuText]}>
                {item.label}
              </Text>
              {isActive && <View style={styles.activeIndicator} />}
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={({ pressed }) => [styles.logoutButton, pressed && { opacity: 0.8 }]}
        onPress={() => {
          logout();
          router.replace("/" as any);
        }}
      >
        <Text style={styles.logoutText}>🔒  Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 260,
    backgroundColor: "#0f172a", // Premium slate 900 dark background
    height: "100%",
    paddingTop: 32,
    paddingHorizontal: 20,
    flexDirection: "column",
    borderRightWidth: 1,
    borderRightColor: "#1e293b",
  },
  brandWrapper: {
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  brand: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  brandSub: {
    color: "#64748b", // Slate 500
    fontSize: 12,
    fontWeight: "500",
    marginTop: 4,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  divider: {
    height: 1,
    backgroundColor: "#1e293b", // Slate 800 divider
    marginVertical: 20,
  },
  menu: {
    flex: 1,
    gap: 6,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activeMenuItem: {
    backgroundColor: "#1e293b", // Slate 800 background for active item
  },
  pressedMenuItem: {
    backgroundColor: "#1e293b80",
  },
  menuText: {
    color: "#94a3b8", // Slate 400
    fontSize: 14,
    fontWeight: "600",
  },
  activeMenuText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  activeIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#3b82f6", // Vibrant blue active indicator
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: "#1e293b",
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 24,
    alignItems: "center",
    backgroundColor: "#0f172a",
  },
  logoutText: {
    color: "#ef4444", // Red logout text
    fontSize: 14,
    fontWeight: "600",
  },
});

