import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import Profile from "./profile";

export default function HomeScreen() {
  const { user, login } = useAuth();
  const [showProfile, setShowProfile] = useState(false);

  // Demo: Set a mock user for testing
  useEffect(() => {
    if (!user) {
      login(
        {
          _id: "demo-user-id",
          username: "demo_user",
          email: "demo@example.com",
        },
        "demo-token"
      );
    }
  }, [user, login]);

  if (showProfile) {
    return <Profile onBack={() => setShowProfile(false)} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to CodeGirls React</Text>
      <Text style={styles.subtitle}>
        {user ? `Logged in as: ${user.username}` : "Not logged in"}
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => setShowProfile(true)}
      >
        <Text style={styles.buttonText}>Go to Profile</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 30,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    minWidth: 200,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
