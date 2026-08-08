import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { useAttendance } from "../context/AttendanceContext";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginType, setLoginType] = useState<"employee" | "admin">("employee");
  const { login } = useAttendance();

  const handleLogin = () => {
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    if (loginType === "admin") {
      if (email !== "ceo@company.com" && email !== "hr@company.com") {
        alert("Invalid Admin credentials. Use ceo@company.com");
        return;
      }
    }

    login(email);
    router.push("/dashboard");
  };

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, loginType === "employee" && styles.activeTab]}
            onPress={() => setLoginType("employee")}
          >
            <Text style={[styles.tabText, loginType === "employee" && styles.activeTabText]}>Employee</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, loginType === "admin" && styles.activeTab]}
            onPress={() => setLoginType("admin")}
          >
            <Text style={[styles.tabText, loginType === "admin" && styles.activeTabText]}>CEO / HR</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>
          {loginType === "employee" ? "Employee Login" : "Admin Login"}
        </Text>

        {loginType === "admin" && (
          <Text style={styles.hintText}>
            Use ID: ceo@company.com | Password: any
          </Text>
        )}

        <TextInput
          style={styles.input}
          placeholder="Enter Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <TextInput
          style={styles.input}
          placeholder="Enter Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 25,
    backgroundColor: "#F5F7FA",
  },
  formContainer: {
    width: "100%",
    maxWidth: 450,
    alignSelf: "center",
    backgroundColor: "#fff",
    padding: 40,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#2563EB",
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },

  button: {
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: 20,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "600",
  },
  activeTabText: {
    color: "#2563EB",
  },
  hintText: {
    textAlign: "center",
    color: "#10B981",
    marginBottom: 15,
    fontSize: 14,
    fontWeight: "500",
  },
});