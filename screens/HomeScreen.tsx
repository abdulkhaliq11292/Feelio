// screens/HomeScreen.tsx
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { RootStackParamList } from "../types/navigation";
import { saveEntry } from "../utils/storage";
import { Ionicons } from "@expo/vector-icons";
import StripeModal from "./StripeModal";
import IAPurchaseScreen from "./IAPurchaseScreen";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

const EMOJIS = ["😄", "😐", "😢", "😡", "😴"];
const emojiLabels: { [key: string]: string } = {
  "😄": "Happy",
  "😐": "Neutral",
  "😢": "Sad",
  "😡": "Angry",
  "😴": "Tired",
};

export default function HomeScreen({ navigation }: Props) {
  const [selectedMood, setSelectedMood] = useState<string>("");

  const [note, setNote] = useState<string>("");

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const [modalVisible, setModalVisible] = useState(false);


  
  const handleSelectMood = (emoji: string) => {
    setSelectedMood(emoji);
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.3,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleSave = async () => {
    if (!selectedMood) {
      Alert.alert("Select a Mood", "Please select a mood before saving.");
      return;
    }

    const entry = {
      date: new Date().toISOString().split("T")[0],
      mood: selectedMood,
      note,
    };

    await saveEntry(entry);
    Alert.alert("Success", "Mood saved!");
    setSelectedMood("");
    setNote("");
  };

  return (
    <LinearGradient colors={["#d0f0c0", "#a8e6cf"]} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 20}
      >

        {/* Coffee Button */}
      <View style={{ position: 'absolute', top: 5, left: 13, zIndex: 1 }}>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={{
            backgroundColor: '#0F766E',
            borderRadius: 60,
            padding: 8,
            elevation: 3,
          }}
        >
          <Ionicons name="cafe" size={25} color="white" />
        </TouchableOpacity>
      </View>

        {/* Modal for IAP */}
        <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <IAPurchaseScreen onClose={() => setModalVisible(false)} />
      </Modal>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            {/* Header */}
            <Text style={styles.title}>How are you feeling today?</Text>



             
            {/* Shortcut Button to Emoji Screen */}
            {/* <TouchableOpacity
              style={styles.quickEmojiButton}
              onPress={() => navigation.navigate("Emoji")}
            >
              <Text style={styles.quickEmoji}>😐</Text>
            </TouchableOpacity> */}

            {/* Selected Emoji Display */}
            {selectedMood ? (
              <View style={styles.selectedEmojiContainer}>
                <Text style={styles.selectedEmoji}>{selectedMood}</Text>
                <Text style={styles.selectedEmojiText}>
                  {emojiLabels[selectedMood]}
                </Text>
              </View>
            ) : null}

            {/* Emoji Picker Row */}
            <View style={styles.emojiRow}>
              {EMOJIS.map((emoji) => {
                const isSelected = selectedMood === emoji;
                return (
                  <TouchableOpacity
                    key={emoji}
                    activeOpacity={0.8}
                    onPress={() => handleSelectMood(emoji)}
                    style={[
                      styles.emojiButton,
                      isSelected && styles.selectedEmojiButton,
                    ]}
                  >
                    <Animated.Text
                      style={[
                        styles.emoji,
                        isSelected && { transform: [{ scale: scaleAnim }] },
                      ]}
                    >
                      {emoji}
                    </Animated.Text>
                    <Text style={styles.emojiLabel}>{emojiLabels[emoji]}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Note Input */}
            <TextInput
              style={styles.input}
              placeholder="Add a note (optional)"
              value={note}
              onChangeText={setNote}
              placeholderTextColor="#666"
              multiline
            />

            {/* Save Button */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <LinearGradient
                colors={["#abe99b", "#a8e063"]}
                style={styles.gradientButton}
              >
                <Text style={styles.buttonText}>Save Mood</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* History Button */}
            <TouchableOpacity
              style={styles.historyButton}
              onPress={() => navigation.navigate("History")}
            >
              <Text style={styles.historyText}>📜 View History</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 30,
  },

  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 25,
    padding: 25,
    width: "90%",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 15,
    elevation: 10,
    alignItems: "center",
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
    color: "#1f2937",
    textAlign: "center",
  },

  quickEmojiButton: {
    backgroundColor: "#FFDEE9",
    padding: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 15,
  },
  quickEmoji: { fontSize: 20 },

  selectedEmojiContainer: {
    marginBottom: 20,
    backgroundColor: "#e0f7da",
    padding: 20,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#56ab2f",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  selectedEmoji: { fontSize: 48 },
  selectedEmojiText: {
    marginTop: 6,
    fontSize: 16,
    fontWeight: "600",
    color: "#2f4f4f",
  },

  emojiRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    flexWrap: "wrap",
    width: "100%",
    marginBottom: 25,
  },

  emojiButton: {
    margin: 5,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 3,
    alignItems: "center",
    minWidth: 70,
  },
  selectedEmojiButton: {
    borderColor: "#56ab2f",
    backgroundColor: "#d0f0c0",
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },

  emoji: { fontSize: 36 },
  emojiLabel: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "600",
    color: "#4b5563",
    textAlign: "center",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    width: "100%",
    padding: 12,
    marginBottom: 20,
    backgroundColor: "#f9fafb",
    color: "#111827",
    textAlignVertical: "top",
    minHeight: 70,
  },

  saveButton: {
    width: "100%",
    borderRadius: 20,
    marginBottom: 15,
    overflow: "hidden",
  },
  gradientButton: {
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  historyButton: { paddingVertical: 12, paddingHorizontal: 20 },
  historyText: { color: "#56ab2f", fontWeight: "600", fontSize: 16 },
});
