import React, { useState } from "react";
import { View, Text, FlatList, StyleSheet, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons"; // 👈 Import Ionicons
import emojis from "../assets/emojis.json"; // your emojis file

const EmojiScreen = () => {
  const navigation = useNavigation();

  const [categories] = useState(
    Object.entries(emojis).map(([name, emojis]) => ({
      name,
      emojis,
    }))
  );

  return (
    <LinearGradient colors={["#ffffff", "#ffffff"]} style={styles.container}>
      {/* Back Button */}
      <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back-circle" size={40} color="#4caf50" />
      </Pressable>

      {/* Header */}
      <Text style={styles.header}>Emoji Categories</Text>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.name}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [
              styles.card,
              pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
            ]}
            onPress={() =>
              navigation.navigate("EmojiCategory", {
                name: item.name,
                emojis: item.emojis,
              })
            }
          >
            <LinearGradient
              colors={["#abe99b", "#a8e063"]}
              style={styles.cardGradient}
            >
              <Text style={styles.categoryTitle}>{item.name}</Text>
              <Text style={styles.emojiPreview}>
                {item.emojis.slice(0, 8).join(" ")} ...
              </Text>
            </LinearGradient>
          </Pressable>
        )}
      />
    </LinearGradient>
  );
};

export default EmojiScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  backButton: {
    position: "absolute",
    marginTop:45,
    marginRight:20,
    top: 20,
    left: 12,
    zIndex: 10,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 50,
    padding: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#abe99b",
    textAlign: "center",
    marginBottom: 20,
    letterSpacing: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 2,
    borderColor: "#abe99b",
    borderRadius: 10,
    alignSelf: "center",
    backgroundColor: "rgba(171, 233, 155, 0.1)",
  },
  card: {
    borderRadius: 18,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  cardGradient: {
    padding: 20,
    borderRadius: 18,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 10,
  },
  emojiPreview: {
    fontSize: 22,
  },
});
