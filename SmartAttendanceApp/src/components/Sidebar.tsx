import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { router, usePathname } from "expo-router";

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { label: "🏠  Dashboard", route: "/dashboard" },
    { label: "📷  Face Update", route: "/face-update" },
    { label: "📊  Smarter Attendance", route: "/smarter-attendance" },
    { label: "🤳  Selfie Attendance", route: "/selfie-attendance" },
  ];

  return (
    <View style={styles.sidebar}>
      <Text style={styles.brand}>Smart Attend</Text>
      <Text style={styles.brandSub}>Attendance Portal</Text>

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
        style={({ pressed }) => [styles.logoutButton, pressed && { opacity: 0.7 }]}
        onPress={() => router.replace("/" as any)}
      >
        <Text style={styles.logoutText}>🔒  Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 250,
    backgroundColor: "#1a1d23",
    height: "100%",
    paddingTop: 24,
    paddingHorizontal: 16,
    flexDirection: "column",
  },
  brand: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    paddingLeft: 8,
    letterSpacing: 0.5,
  },
  brandSub: {
    color: "#6c757d",
    fontSize: 11,
    paddingLeft: 8,
    marginTop: 2,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  divider: {
    height: 1,
    backgroundColor: "#2d3139",
    marginVertical: 16,
    marginHorizontal: 4,
  },
  menu: {
    flex: 1,
    gap: 4,
  },
  menuItem: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activeMenuItem: {
    backgroundColor: "#2d3139",
  },
  pressedMenuItem: {
    backgroundColor: "#252830",
  },
  menuText: {
    color: "#8d95a3",
    fontSize: 14,
    fontWeight: "500",
  },
  activeMenuText: {
    color: "#fff",
    fontWeight: "600",
  },
  activeIndicator: {
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: "#4f8ef7",
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: "#2d3139",
    paddingVertical: 11,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: "center",
    backgroundColor: "#1e2128",
  },
  logoutText: {
    color: "#8d95a3",
    fontSize: 14,
    fontWeight: "500",
  },
});

