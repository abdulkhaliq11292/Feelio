import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
} from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons"; // 👈 Import Ionicons
const { width } = Dimensions.get("window");

const EmojiCategory = () => {
  const route = useRoute<RouteProp<any>>();
  const { name, emojis } = route.params as { name: string; emojis: string[] };
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      <LinearGradient
        colors={["#4CAF50", "#2E7D32"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.title}>{name}</Text>

       
  {/* Back Button */}
      <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back-circle" size={40} color="#4caf50" />
      </Pressable>

      </LinearGradient>

      {/* Emojis Grid */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.emojiGrid}>
          {emojis.map((emoji, index) => (
            <View key={index} style={styles.emojiCard}>
              <Text style={styles.emoji}>{emoji}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default EmojiCategory;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FFF7",
  },
  header: {
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 15,
  },
  title: {
    fontSize: 25,
    marginTop:10,
    fontWeight: "bold",
    color: "white",
    letterSpacing: 1,
  },
  scrollContent: {
    padding: 15,
  },
  emojiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  emojiCard: {
    width: width / 4 - 20,
    height: width / 4 - 20,
    marginBottom: 15,
    backgroundColor: "white",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  emoji: {
    fontSize: 30,
  },
  backButton: {
    position: "absolute",
    marginTop:25,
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
});
