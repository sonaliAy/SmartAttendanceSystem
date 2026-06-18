import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";
import { router } from "expo-router";

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.innerContainer}>
        {/* Navbar */}
        <View style={styles.navbar}>
          <View style={styles.logoContainer}>
            <Image 
              source={require("../../assets/logo.png")} 
              style={styles.navLogoImage} 
            />
            <Text style={styles.logo}>Smart Attendance</Text>
          </View>

          <View style={styles.menu}>
            <Text style={styles.menuItem}>Home</Text>
            <Text style={styles.menuItem}>About</Text>
            <Text style={styles.menuItem}>Pricing</Text>
          </View>
        </View>

        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.title}>
            Revolutionary Face Recognition Attendance System
          </Text>

          <Text style={styles.subtitle}>
            Eliminate buddy punching, save time, and get accurate attendance data
            with our AI-powered facial recognition technology.
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.demoButton}
              onPress={() => router.push("/login")}
            >
              <Text style={styles.demoButtonText}>Try Demo</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.planButton}>
              <Text style={styles.planButtonText}>View Plans</Text>
            </TouchableOpacity>
          </View>

          <Image
            source={require("../../assets/attendance.jpg")}
            style={styles.image}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2563EB",
  },
  scrollContent: {
    flexGrow: 1,
  },
  innerContainer: {
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
  },

  navbar: {
    marginTop: 60,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  navLogoImage: {
    width: 40,
    height: 40,
    marginRight: 10,
    borderRadius: 8,
  },
  logo: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },

  menu: {
    flexDirection: "row",
  },

  menuItem: {
    color: "#fff",
    marginLeft: 20,
    fontSize: 16,
  },

  hero: {
    padding: 20,
    marginTop: 40,
  },

  title: {
    color: "#fff",
    fontSize: 40,
    fontWeight: "bold",
    lineHeight: 55,
  },

  subtitle: {
    color: "#fff",
    fontSize: 18,
    marginTop: 20,
    lineHeight: 30,
  },

  buttonContainer: {
    flexDirection: "row",
    marginTop: 30,
  },

  demoButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginRight: 15,
  },

  demoButtonText: {
    color: "#000",
    fontWeight: "bold",
  },

  planButton: {
    borderWidth: 1,
    borderColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },

  planButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  image: {
    width: "100%",
    aspectRatio: 16 / 9,
    maxHeight: 500,
    marginTop: 40,
    borderRadius: 20,
    resizeMode: "cover",
  },
});