import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { getEntries, deleteEntry, clearEntries } from "../utils/storage"; // ✅ use your storage helpers

// Enable animation on Android
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const HistoryScreen = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [historyData, setHistoryData] = useState<any[]>([]);

  // ⏳ Load data from AsyncStorage
  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      const loadData = async () => {
        const data = await getEntries();
        if (mounted) setHistoryData(data);
      };
      loadData();
      return () => {
        mounted = false;
      };
    }, [])
  );

  const toggleExpand = (id: string) => {
    LayoutAnimation.easeInEaseOut();
    setExpandedId(expandedId === id ? null : id);
  };

  // 🗑 Delete a single note
  const deleteItem = async (id: string) => {
    Alert.alert("Delete", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteEntry(id);
          const updated = await getEntries();
          setHistoryData(updated);
        },
      },
    ]);
  };

  // 🚮 Clear all history
  const clearAll = () => {
    Alert.alert("Clear All", "This will remove all history. Continue?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          await clearEntries();
          setHistoryData([]);
        },
      },
    ]);
  };

  const renderItem = ({ item }: any) => {
    const isExpanded = expandedId === item.id;
    const hasNote = item.note && item.note.trim() !== "";

    return (
      <TouchableOpacity
        onPress={() => hasNote && toggleExpand(item.id)} // ✅ only expand if note exists
        activeOpacity={0.9}
        disabled={!hasNote} // ✅ disable touch if no note
      >
        <LinearGradient colors={["#d4fc79", "#96e6a1"]} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.mood}>{item.mood}</Text>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.date}>{item.date}</Text>
              <Text style={styles.notePreview} numberOfLines={1}>
                {item.note}
              </Text>
            </View>
            <TouchableOpacity onPress={() => deleteItem(item.id)}>
              <Ionicons name="trash" size={20} color="#c62828" />
            </TouchableOpacity>

            {/* ✅ Only show arrow if note exists */}
            {hasNote && (
              <Ionicons
                name={isExpanded ? "chevron-up" : "chevron-down"}
                size={20}
                color="#2e7d32"
                style={{ marginLeft: 8 }}
              />
            )}
          </View>

          {/* ✅ Show expanded content only if note exists */}
          {isExpanded && hasNote && (
            <View style={styles.expandedContent}>
              <Text style={styles.fullNote}>{item.note}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={["#2e7d32", "#66bb6a"]} style={styles.header}>
        <Text style={styles.headerText}>Mood History</Text>
        {/* {historyData.length > 0 && (
          <TouchableOpacity onPress={clearAll}>
            <Ionicons name="trash-bin" size={22} color="white" />
          </TouchableOpacity>
        )} */}
      </LinearGradient>

      {/* History List */}
      <FlatList
        data={historyData}
        keyExtractor={(item, index) => item.id || index.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <LinearGradient
            colors={["#f0fdf4", "#d1fae5"]}
            style={styles.emptyCard}
          >
            <View style={styles.emptyIconContainer}>
              <Ionicons name="happy-outline" size={40} color="#22c55e" />
            </View>
            <Text style={styles.emptyCardTitle}>No Mood Data Yet</Text>
            <Text style={styles.emptyCardSubtitle}>
              Log your moods daily to see your mental health trends over the
              week.
            </Text>
          </LinearGradient>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5fff8",
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 5,
  },
  headerText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
  },
  card: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  mood: {
    fontSize: 26,
  },
  date: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1b5e20",
  },
  notePreview: {
    fontSize: 13,
    color: "#2e7d32",
  },
  expandedContent: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.4)",
    paddingTop: 8,
  },
  fullNote: {
    fontSize: 14,
    color: "#1a1a1a",
  },
  emptyCard: {
    marginTop: 150,
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 4,
  },
  emptyIconContainer: {
    backgroundColor: "#dcfce7",
    padding: 12,
    borderRadius: 50,
    marginBottom: 12,
  },
  emptyCardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#16a34a",
    marginBottom: 6,
  },
  emptyCardSubtitle: {
    fontSize: 15,
    color: "#4b5563",
    textAlign: "center",
    lineHeight: 20,
  },
});

export default HistoryScreen;
