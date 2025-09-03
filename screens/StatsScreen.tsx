// screens/StatsScreen.tsx
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Dimensions,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { BarChart, LineChart } from "react-native-chart-kit";
import { LinearGradient } from "expo-linear-gradient";
import { getEntries, MoodEntry } from "../utils/storage";
import { getMoodFrequency, getMoodTrend } from "../utils/charts";
import { Ionicons } from "@expo/vector-icons";

// --- Layout constants so chart width matches the card content exactly ---
const CARD_H_MARGIN = 16;
const CARD_H_PADDING = 20;
const WINDOW_WIDTH = Dimensions.get("window").width;
const CHART_WIDTH = WINDOW_WIDTH - CARD_H_MARGIN * 2 - CARD_H_PADDING * 2;

export default function StatsScreen() {
  const navigation = useNavigation();

  const [labels, setLabels] = useState<string[]>([]);
  const [counts, setCounts] = useState<number[]>([]);
  const [trendLabels, setTrendLabels] = useState<string[]>([]);
  const [trendScores, setTrendScores] = useState<number[]>([]);
  const [selectedBar, setSelectedBar] = useState<number | null>(null);

  const [weeklyLabels, setWeeklyLabels] = useState<string[]>([]);
  const [weeklyData, setWeeklyData] = useState<number[]>([]);

  const [streak, setStreak] = useState<boolean[]>(new Array(7).fill(false));
  const [longestChain, setLongestChain] = useState(0);

  // ✅ Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedEmojis, setSelectedEmojis] = useState<string[]>([]);

  // ✅ Emojis colors
  const moodColors: { [key: string]: string } = {
    "😄": "#FFD700",
    "😐": "#6B7280",
    "😢": "#1E90FF",
    "😡": "#FF4500",
    "😴": "#8B5CF6",
  };

  const moodScores: { [key: string]: number } = {
    "😄": 5,
    "😐": 3,
    "😢": 2,
    "😡": 1,
    "😴": 2,
  };

  const scoreLabels: { [key: number]: string } = {
    5: "Excellent 😄",
    4: "Good 🙂",
    3: "Neutral 😐",
    2: "Sad 😢",
    1: "Very Bad 😡",
    0: "No Data",
  };

  // Store emojis for each day (keyed by "MM-DD" to match weeklyLabels)
  const [savedEmojis, setSavedEmojis] = useState<Record<string, string[]>>({});

  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      const loadData = async () => {
        const entries: MoodEntry[] = await getEntries();
        if (!mounted) return;

        // -------- Mood Frequency --------
        const freq = getMoodFrequency(entries);
        setLabels(freq.map((d) => d.mood));
        setCounts(freq.map((d) => d.count));

        // -------- Daily Trend (Average Score per day) --------
        const trend = getMoodTrend(entries);
        const avgScores = trend.dates.map((date) => {
          const dayEntries = entries.filter((e) => e.date === date);
          if (dayEntries.length === 0) return 0;
          const sum = dayEntries.reduce(
            (acc, e) => acc + (moodScores[e.mood] || 0),
            0
          );
          return sum / dayEntries.length;
        });
        setTrendLabels(trend.dates.map((d) => d.slice(5)));
        setTrendScores(avgScores);

        // -------- Weekly 7-Day (Daily Averages) --------
        const last7Days: string[] = Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return d.toISOString().split("T")[0];
        });

        const labels7 = last7Days.map((d) => d.slice(5));
        const data7 = last7Days.map((day) => {
          const dayEntries = entries.filter((e) => e.date === day);
          if (dayEntries.length === 0) return 0;
          const sum = dayEntries.reduce(
            (acc, e) => acc + (moodScores[e.mood] || 0),
            0
          );
          return sum / dayEntries.length;
        });

        // Save weekly chart data
        setWeeklyLabels(labels7);
        setWeeklyData(data7);

        // Save emojis for each day
        const emojiMap: Record<string, string[]> = {};
        last7Days.forEach((day) => {
          const dayEntries = entries.filter((e) => e.date === day);
          emojiMap[day.slice(5)] = dayEntries.map((e) => e.mood);
        });
        setSavedEmojis(emojiMap);

        // -------- Streak Card Data --------
        const daysOfWeek = Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return d.toISOString().split("T")[0];
        });
        const streakData = daysOfWeek.map((day) =>
          entries.some((e) => e.date === day)
        );
        setStreak(streakData);

        // Longest chain
        let max = 0,
          current = 0;
        streakData.forEach((v) => {
          if (v) {
            current++;
            max = Math.max(max, current);
          } else {
            current = 0;
          }
        });
        setLongestChain(max);
      };

      loadData();
      return () => {
        mounted = false;
      };
    }, [])
  );

  const totalCount = counts.reduce((sum, c) => sum + c, 0);
  const percentages = counts.map((c) =>
    totalCount > 0 ? Math.round((c / totalCount) * 100) : 0
  );

  const xLabelRotationBars = labels.length > 6 ? 45 : 0;
  const barWidth = CHART_WIDTH / Math.max(labels.length, 1);

  return (
    <LinearGradient
      colors={["#e8f5e9", "#a5d6a7", "#66bb6a"]}
      style={styles.gradient}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        <Text style={styles.header}>🌿 Mood Dashboard</Text>

        {labels.length === 0 ? (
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
        ) : (
          <>
            {/* -------- Mood Frequency -------- */}
            <LinearGradient colors={["#ffffff", "#f1fdf3"]} style={styles.card}>
              <Text style={styles.cardTitle}>Mood Frequency</Text>
              <BarChart
                data={{ labels, datasets: [{ data: counts }] }}
                width={CHART_WIDTH}
                height={260}
                fromZero
                showValuesOnTopOfBars
                withInnerLines={false}
                verticalLabelRotation={xLabelRotationBars}
                chartConfig={{
                  ...chartConfig,
                  color: (opacity = 1, index?: number) =>
                    typeof index === "number" && labels[index]
                      ? moodColors[labels[index]] || "#4e79a7"
                      : "#4e79a7",
                  fillShadowGradientOpacity: 1,
                  barPercentage: 0.6,
                  propsForBackgroundLines: {
                    strokeDasharray: "",
                    stroke: "#e5e7eb",
                  },
                }}
                style={styles.chart}
                yAxisLabel={""}
                yAxisSuffix={""}
              />

              {/* Tap-zones for tooltips */}
              <View
                style={[
                  styles.tooltipContainer,
                  { left: CARD_H_PADDING, right: CARD_H_PADDING, height: 260 },
                ]}
              >
                {labels.map((_, i) => (
                  <Pressable
                    key={i}
                    style={{
                      width: barWidth,
                      position: "absolute",
                      bottom: 0,
                      left: i * barWidth,
                      height: 260,
                      justifyContent: "flex-start",
                      alignItems: "center",
                    }}
                    onPress={() =>
                      setSelectedBar(selectedBar === i ? null : i)
                    }
                  >
                    {selectedBar === i && (
                      <View style={styles.tooltip}>
                        <Text style={styles.tooltipText}>
                          {counts[i]} entries ({percentages[i]}%)
                        </Text>
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>
            </LinearGradient>

            {/* -------- Weekly Mental Health (7 Days) -------- */}
            <LinearGradient colors={["#ffffff", "#e8f5e9"]} style={styles.card}>
              <Text style={styles.cardTitle}>
                Weekly Mental Health (7 Days)
              </Text>

              <View>
                <LineChart
  data={{
    labels: weeklyLabels,
    datasets: [{ data: weeklyData }],
  }}
  width={CHART_WIDTH}
  height={220}
  fromZero
  yAxisInterval={1}
  formatXLabel={(label) => {
    const parts = label.split("-");
    if (parts.length === 2) {
      let [month, day] = parts;
  
      // remove leading zero
      if (month.startsWith("0")) month = month.slice(1);
      if (day.startsWith("0")) day = day.slice(1);
  
      return `${month}/${day}`;
    }
    return label;
  }}
  segments={5}
  chartConfig={{
    ...chartConfig,
    color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
    propsForDots: {
      r: "5",
      strokeWidth: "2",
      stroke: "#22c55e",
    },
    propsForBackgroundLines: {
      strokeDasharray: "",
      stroke: "#e5e7eb",
    },
  }}
  bezier
  style={styles.chart}
/>


                {/* Full overlay: slide anywhere to pick a day */}
                <Pressable
                  style={StyleSheet.absoluteFill}
                  onPress={(e) => {
                    const { locationX } = e.nativeEvent;
                    const n = weeklyLabels.length;
                    if (!n) return;
                    const segmentWidth = CHART_WIDTH / n;
                    const index = Math.min(
                      n - 1,
                      Math.max(0, Math.floor(locationX / segmentWidth))
                    );
                    const day = weeklyLabels[index];
                    const dayEmojis = savedEmojis[day] || [];
                    setSelectedDay(day);
                    setSelectedEmojis(dayEmojis);
                    setModalVisible(true);
                  }}
                />
              </View>

              <View style={styles.scoreLabelsContainer}>
                {Object.entries(scoreLabels)
                  .sort((a, b) => Number(b[0]) - Number(a[0]))
                  .map(([score, label]) => (
                    <Text key={score} style={styles.scoreLabelText}>
                      {score}: {label}
                    </Text>
                  ))}
              </View>
            </LinearGradient>
          </>
        )}
      </ScrollView>

      {/* ✅ Emoji Modal */}
    {/* ✅ Emoji Modal */}
<Modal
  transparent
  animationType="fade"
  visible={modalVisible}
  onRequestClose={() => setModalVisible(false)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalBox}>
      <Text style={styles.modalTitle}>
        {selectedDay} • {selectedEmojis.length}{" "}
        {selectedEmojis.length === 1 ? "emoji" : "emojis"}
      </Text>

      <Text style={styles.modalEmojis}>
        {selectedEmojis.length > 0
          ? selectedEmojis.join("  ")
          : "No emojis saved"}
      </Text>

      <Pressable
        style={styles.modalButton}
        onPress={() => setModalVisible(false)}
      >
        <Text style={styles.modalButtonText}>Got it</Text>
      </Pressable>
    </View>
  </View>
</Modal>

    </LinearGradient>
  );
}

const chartConfig = {
  backgroundGradientFrom: "#f9fafb",
  backgroundGradientTo: "#f3f4f6",
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(78, 121, 167, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0,0,0,${opacity})`,
};

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, paddingTop: 30 },
  header: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#1B5E20",
    letterSpacing: 1,
  },
  card: {
    borderRadius: 20,
    padding: CARD_H_PADDING,
    marginVertical: 14,
    marginHorizontal: CARD_H_MARGIN,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 5,
    position: "relative",
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 14,
    color: "#1f2937",
    textAlign: "center",
  },
  chart: { borderRadius: 16, alignSelf: "center" },
  tooltipContainer: { position: "absolute", bottom: 0 },
  tooltip: {
    backgroundColor: "#111827",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 4,
  },
  tooltipText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  scoreLabelsContainer: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-around",
    flexWrap: "wrap",
  },
  scoreLabelText: {
    fontSize: 14,
    color: "#1f2937",
    fontWeight: "500",
    marginVertical: 2,
  },
  emptyCard: {
    marginTop: 100,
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
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 10,
    paddingHorizontal: 10,
  },
  dayContainer: { alignItems: "center", flex: 1 },
  circle: {
    width: 42,
    height: 42,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 3,
  },
  filledCircle: { backgroundColor: "#22c55e" },
  emptyCircle: {
    borderWidth: 2,
    borderColor: "#22c55e",
    backgroundColor: "white",
  },
  dayLabel: { fontSize: 14, fontWeight: "600", color: "#374151" },
  chain: {
    marginTop: 14,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    color: "#065f46",
  },
  // ✅ Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "75%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "center",
    color: "#333",
  },
  modalEmojis: {
    fontSize: 20,
    textAlign: "center",
    marginBottom: 18,
  },
  modalButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  modalButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});
