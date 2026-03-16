import React, { useState, useMemo } from "react";
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";

type FeatherIconName = React.ComponentProps<typeof Feather>["name"];

type Packaging = "plastic" | "paper" | "tumbler" | "none";

interface LogEntry {
  id: string;
  quantity: number;
  packaging: Packaging;
  plastic_grams: number;
  carbon_grams: number;
  earnedPoints: number;
  date: string;
}

interface Level {
  name: string;
  minPoints: number;
  color: string;
  bg: string;
  bar: string;
}

interface Progress {
  progress: number;
  pointsNeeded: number;
  nextLevel: string;
}

interface AlertConfig {
  title: string;
  message: string;
}

const PLASTIC_GRAMS_PER_CUP = 10;
const CO2_FACTOR = 6;

const PLASTIC_MULTIPLIER: Record<Packaging, number> = {
  plastic: 1.0,
  paper: 0.3,
  tumbler: 0.0,
  none: 0.0,
};

const POINTS_TABLE = {
  log_any_coffee: 5,
  use_tumbler: 20,
  use_paper: 8,
  first_log: 25,
};

const LEVELS = [
  { name: "Eco Beginner", minPoints: 0, color: "#64748b", bg: "#f1f5f9", bar: "#94a3b8" },
  { name: "Eco Supporter", minPoints: 500, color: "#22c55e", bg: "#dcfce7", bar: "#4ade80" },
  { name: "Eco Warrior", minPoints: 1500, color: "#0ea5e9", bg: "#e0f2fe", bar: "#38bdf8" },
  { name: "Eco Hero", minPoints: 3000, color: "#f97316", bg: "#ffedd5", bar: "#fb923c" },
  { name: "Eco Champion", minPoints: 6000, color: "#a855f7", bg: "#f3e8ff", bar: "#c084fc" },
];

function calculateImpact(quantity: number, packaging: Packaging) {
  const plasticPerCup = PLASTIC_GRAMS_PER_CUP * (PLASTIC_MULTIPLIER[packaging] ?? 1);
  const plastic_grams = quantity * plasticPerCup;
  const carbon_grams = plastic_grams * CO2_FACTOR;
  return { plastic_grams, carbon_grams };
}

function getLevelForPoints(points: number): Level {
  return [...LEVELS].reverse().find((l) => points >= l.minPoints) || LEVELS[0];
}

function getProgressToNextLevel(points: number): Progress {
  const currentIdx = LEVELS.findIndex((l) => l.name === getLevelForPoints(points).name);
  const next = LEVELS[currentIdx + 1];
  if (!next) return { progress: 1, pointsNeeded: 0, nextLevel: "Max Level" };
  const current = LEVELS[currentIdx];
  const range = next.minPoints - current.minPoints;
  const earned = points - current.minPoints;
  return { progress: earned / range, pointsNeeded: next.minPoints - points, nextLevel: next.name };
}

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState<"home" | "log" | "history" | "profile">("home");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [points, setPoints] = useState<number>(0);
  const [alertConfig, setAlertConfig] = useState<AlertConfig | null>(null);

  const totals = useMemo(() => {
    return logs.reduce(
      (acc, log) => ({
        plastic: acc.plastic + log.plastic_grams,
        carbon: acc.carbon + log.carbon_grams,
        coffees: acc.coffees + log.quantity,
        tumblers: acc.tumblers + (log.packaging === "tumbler" ? log.quantity : 0),
      }),
      { plastic: 0, carbon: 0, coffees: 0, tumblers: 0 }
    );
  }, [logs]);

  const currentLevel = getLevelForPoints(points);
  const levelProgress = getProgressToNextLevel(points);

  const handleLogCoffee = (
    input1: { count: number; type: Packaging }[] | number,
    input2?: Packaging
  ) => {
    const itemsToLog: Array<{ quantity: number; packaging: Packaging }> = Array.isArray(input1)
      ? input1.map((item) => ({ quantity: item.count, packaging: item.type }))
      : [{ quantity: input1, packaging: input2 ?? "plastic" }];

    let generatedLogs: LogEntry[] = [];
    let totalEarnedPoints = 0;
    let isFirstLog = logs.length === 0;

    itemsToLog.forEach((item) => {
      const { plastic_grams, carbon_grams } = calculateImpact(item.quantity, item.packaging);
      let earnedPoints = POINTS_TABLE.log_any_coffee;
      if (item.packaging === "tumbler") earnedPoints += POINTS_TABLE.use_tumbler;
      else if (item.packaging === "paper") earnedPoints += POINTS_TABLE.use_paper;

      if (isFirstLog) {
        earnedPoints += POINTS_TABLE.first_log;
        isFirstLog = false;
      }

      generatedLogs.push({
        id: Date.now().toString() + Math.random().toString(36).substring(7),
        quantity: item.quantity,
        packaging: item.packaging,
        plastic_grams,
        carbon_grams,
        earnedPoints,
        date: new Date().toISOString(),
      });
      totalEarnedPoints += earnedPoints;
    });

    setLogs((prev) => [...generatedLogs, ...prev]);
    setPoints((prev) => prev + totalEarnedPoints);

    setAlertConfig({
      title: "Berhasil dicatat!",
      message: `Kamu mendapatkan +${totalEarnedPoints} poin!`,
    });

    setActiveTab("home");
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <View>
          <View style={styles.headerTitleRow}>
            <MaterialCommunityIcons name="leaf" size={24} color="#16a34a" />
            <Text style={styles.headerTitle}>EcoCup</Text>
          </View>
          <Text style={styles.headerSubtitle}>Sip sustainably.</Text>
        </View>
        <View style={[styles.pointsBadge, { backgroundColor: currentLevel.bg }]}> 
          <MaterialCommunityIcons name="trophy" size={16} color={currentLevel.color} />
          <Text style={[styles.pointsText, { color: currentLevel.color }]}>{points} pts</Text>
        </View>
      </View>

      <View style={styles.bodyContainer}>
        {activeTab === "home" && (
          <DashboardTab totals={totals} level={currentLevel} progress={levelProgress} logs={logs} />
        )}
        {activeTab === "log" && <CalculatorTab onLog={handleLogCoffee} />}
        {activeTab === "history" && <HistoryTab logs={logs} />}
        {activeTab === "profile" && <ProfileTab points={points} level={currentLevel} logs={logs} />}
      </View>

      <View style={styles.bottomNav}>
        <NavItem iconName="home" label="Home" isActive={activeTab === "home"} onPress={() => setActiveTab("home")} />
        <NavItem iconName="activity" label="History" isActive={activeTab === "history"} onPress={() => setActiveTab("history")} />

        <View style={styles.fabWrapper}>
          <TouchableOpacity style={styles.fabButton} onPress={() => setActiveTab("log")}> 
            <Feather name="plus-circle" size={28} color="white" />
          </TouchableOpacity>
        </View>

        <NavItem iconName="star" label="Impact" isActive={activeTab === "home"} onPress={() => setActiveTab("home")} />
        <NavItem iconName="user" label="Profile" isActive={activeTab === "profile"} onPress={() => setActiveTab("profile")} />
      </View>

      <Modal transparent visible={!!alertConfig} animationType="fade">
        <View style={styles.alertOverlay}>
          <View style={styles.alertCard}>
            <MaterialCommunityIcons name="check-circle" size={56} color="#22c55e" style={{ marginBottom: 12 }} />
            <Text style={styles.alertTitle}>{alertConfig?.title}</Text>
            <Text style={styles.alertMessage}>{alertConfig?.message}</Text>
            <TouchableOpacity style={styles.alertButton} onPress={() => setAlertConfig(null)}>
              <Text style={styles.alertButtonText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function DashboardTab({
  totals,
  level,
  progress,
  logs,
}: {
  totals: { plastic: number; carbon: number; coffees: number; tumblers: number };
  level: Level;
  progress: Progress;
  logs: LogEntry[];
}) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardSubtitle}>Current Level</Text>
            <Text style={[styles.cardTitle, { color: level.color }]}>{level.name}</Text>
          </View>
          <MaterialCommunityIcons name="trophy" size={36} color={level.color} style={styles.fadedIcon} />
        </View>
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${Math.min(100, Math.max(0, progress.progress * 100))}%`, backgroundColor: level.bar }]} />
        </View>
        <Text style={styles.progressText}>{progress.pointsNeeded > 0 ? `${progress.pointsNeeded} pts to ${progress.nextLevel}` : "Max Level Reached!"}</Text>
      </View>

      <View>
        <Text style={styles.sectionTitle}>Your Impact</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: "#e0f2fe" }]}>
            <View style={styles.statRow}>
              <MaterialCommunityIcons name="water" size={18} color="#0284c7" />
              <Text style={styles.statLabel}>Plastic Saved</Text>
            </View>
            <Text style={styles.statValue}>{totals.tumblers * PLASTIC_GRAMS_PER_CUP}g</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#f0fdf4" }]}>
            <View style={styles.statRow}>
              <MaterialCommunityIcons name="weather-windy" size={18} color="#334155" />
              <Text style={styles.statLabel}>Est. CO2</Text>
            </View>
            <Text style={styles.statValue}>{totals.carbon.toFixed(1)}g</Text>
          </View>
        </View>

        <View style={[styles.statCard, { backgroundColor: "#fffbeb" }]}>
          <View style={styles.statRow}>
            <MaterialCommunityIcons name="coffee" size={18} color="#92400e" />
            <Text style={styles.statLabel}>Total Coffees Logged</Text>
          </View>
          <Text style={styles.statValue}>{totals.coffees}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

function CalculatorTab({ onLog }: { onLog: (input1: { count: number; type: Packaging }[] | number, input2?: Packaging) => void }) {
  const [quantity, setQuantity] = useState<number>(1);
  const [packaging, setPackaging] = useState<Packaging>("plastic");
  const impact = useMemo(() => calculateImpact(quantity, packaging), [quantity, packaging]);

  const typeLabels = { plastic: "Gelas Plastik", paper: "Gelas Kertas", tumbler: "Tumbler Sendiri", none: "Mug / Dine-in" };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.sectionHeader}>Log Coffee</Text>

      <View style={[styles.buttonPrimary, { marginBottom: 16 }]}>
        <Text style={styles.buttonPrimaryText}>Scan Gelas dengan AI (Coming Soon)</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.activeLabel}>Berapa Gelas?</Text>
        <View style={styles.counterRow}>
          <TouchableOpacity onPress={() => setQuantity(Math.max(1, quantity - 1))} style={styles.counterButton}>
            <Text style={styles.counterButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.counterValue}>{quantity}</Text>
          <TouchableOpacity onPress={() => setQuantity(Math.min(20, quantity + 1))} style={styles.counterButton}>
            <Text style={styles.counterButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.activeLabel}>Jenis Kemasan</Text>
        <View style={styles.packagingGrid}>
          {Object.entries(typeLabels).map(([key, label]) => (
            <TouchableOpacity key={key} onPress={() => setPackaging(key as Packaging)} style={[styles.packagingOption, packaging === key ? styles.packagingSelected : styles.packagingUnselected]}>
              <Text style={[styles.packagingOptionText, packaging === key ? styles.packagingSelectedText : null]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: "#1f2937", marginTop: 8 }]}> 
        <Text style={styles.impactLabel}>Estimasi Jejak Karbon</Text>
        <View style={styles.impactRow}>
          <View>
            <Text style={styles.impactSmall}>Plastik</Text>
            <Text style={styles.impactValue}>{impact.plastic_grams.toFixed(1)}g</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.impactSmall}>CO2</Text>
            <Text style={styles.impactValue}>{impact.carbon_grams.toFixed(1)}g</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity onPress={() => onLog(quantity, packaging)} style={[styles.buttonPrimary, { marginTop: 12 }]}>
        <Text style={styles.buttonPrimaryText}>Simpan Log</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function HistoryTab({ logs }: { logs: LogEntry[] }) {
  if (logs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <MaterialCommunityIcons name="package-variant" size={48} color="#94a3b8" />
        <Text style={styles.emptyText}>Belum ada riwayat ngopi.</Text>
        <Text style={styles.emptySubtext}>Catat kopimu hari ini untuk mulai membangun kebiasaan baik!</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.sectionHeader}>Riwayat</Text>
      {logs.map((log) => (
        <View key={log.id} style={styles.historyItem}>
          <View>
            <Text style={styles.historyTitle}>{log.quantity}x {log.packaging}</Text>
            <Text style={styles.historyDate}>{new Date(log.date).toLocaleDateString()}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.historyPoints}>+{log.earnedPoints} pts</Text>
            <Text style={styles.historySub}> {log.plastic_grams}g plastik</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function ProfileTab({ points, level, logs }: { points: number; level: Level; logs: LogEntry[] }) {
  return (
    <ScrollView contentContainerStyle={styles.content}> 
      <View style={styles.profileAvatar}>
        <Text style={styles.profileAvatarText}>JD</Text>
      </View>
      <Text style={styles.profileName}>John Doe</Text>
      <View style={[styles.profileBadge, { backgroundColor: level.bg }]}>
        <Text style={[styles.profileBadgeText, { color: level.color }]}>{level.name}</Text>
      </View>

      <View style={styles.profileMetric}><Text>Total Log Kopi</Text><Text>{logs.length} kali</Text></View>
      <View style={styles.profileMetric}><Text>Total Poin</Text><Text>{points} pts</Text></View>
    </ScrollView>
  );
}

function NavItem({ iconName, label, isActive, onPress }: { iconName: FeatherIconName; label: string; isActive: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.navItem}>
      <Feather name={iconName} size={22} color={isActive ? "#16a34a" : "#94a3b8"} />
      <Text style={[styles.navLabel, { color: isActive ? "#16a34a" : "#94a3b8" }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f8fafc" },
  header: { backgroundColor: "white", padding: 16, borderBottomColor: "#e2e8f0", borderBottomWidth: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: "#16a34a", marginLeft: 8 },
  headerSubtitle: { fontSize: 12, color: "#64748b", marginTop: 2 },
  pointsBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, gap: 4 },
  pointsText: { fontWeight: "bold", marginLeft: 6 },
  bodyContainer: { flex: 1, paddingBottom: 84 },
  content: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: "white", borderRadius: 18, padding: 16, marginBottom: 14, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 10, elevation: 4 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  cardSubtitle: { fontSize: 12, color: "#64748b" },
  cardTitle: { fontSize: 20, fontWeight: "bold" },
  fadedIcon: { opacity: 0.2 },
  progressBarBackground: { height: 8, backgroundColor: "#e2e8f0", borderRadius: 999, overflow: "hidden", marginVertical: 8 },
  progressBarFill: { height: "100%", borderRadius: 999 },
  progressText: { fontSize: 12, color: "#6b7280", textAlign: "right" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  sectionHeader: { fontSize: 20, fontWeight: "bold", marginBottom: 16, color: "#0f172a" },
  statsGrid: { flexDirection: "row", justifyContent: "space-between", gap: 10, marginBottom: 10 },
  statCard: { flex: 1, borderRadius: 14, padding: 12 },
  statRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  statLabel: { color: "#334155", fontSize: 12 },
  statValue: { fontSize: 20, fontWeight: "bold", color: "#0f172a" },
  emptyContainer: { flex: 1, minHeight: Dimensions.get("window").height - 150, alignItems: "center", justifyContent: "center" },
  emptyText: { color: "#64748b", fontSize: 18, fontWeight: "bold", marginTop: 8 },
  emptySubtext: { color: "#94a3b8", marginTop: 4 },
  historyItem: { backgroundColor: "white", borderRadius: 14, padding: 12, marginBottom: 10, borderColor: "#e2e8f0", borderWidth: 1 },
  historyTitle: { fontWeight: "bold", color: "#0f172a" },
  historyDate: { color: "#64748b", fontSize: 12 },
  historyPoints: { fontWeight: "bold", color: "#16a34a" },
  historySub: { color: "#64748b", fontSize: 12 },
  profileAvatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: "#0ea5e9", alignSelf: "center", justifyContent: "center", alignItems: "center", marginVertical: 14 },
  profileAvatarText: { color: "white", fontWeight: "bold", fontSize: 34 },
  profileName: { fontSize: 24, fontWeight: "bold", textAlign: "center" },
  profileBadge: { alignSelf: "center", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, marginTop: 6 },
  profileBadgeText: { fontWeight: "bold" },
  profileMetric: { backgroundColor: "white", borderRadius: 12, padding: 14, marginTop: 10, flexDirection: "row", justifyContent: "space-between", borderColor: "#e2e8f0", borderWidth: 1 },
  activeLabel: { marginBottom: 4, color: "#64748b", fontWeight: "700" },
  counterRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#f8fafc", borderRadius: 12, padding: 8 },
  counterButton: { width: 44, height: 44, borderRadius: 10, backgroundColor: "white", justifyContent: "center", alignItems: "center" },
  counterButtonText: { fontSize: 24, color: "#0f172a" },
  counterValue: { fontSize: 22, fontWeight: "bold", color: "#0f172a" },
  packagingGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8 },
  packagingOption: { width: "48%", paddingVertical: 11, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  packagingSelected: { backgroundColor: "#dcfce7", borderColor: "#22c55e", borderWidth: 2 },
  packagingUnselected: { backgroundColor: "#f8fafc", borderColor: "#dbeafe", borderWidth: 1 },
  packagingOptionText: { fontWeight: "bold", color: "#334155", fontSize: 13 },
  packagingSelectedText: { color: "#166534" },
  impactLabel: { color: "#cbd5e1", marginBottom: 6 },
  impactRow: { flexDirection: "row", justifyContent: "space-between" },
  impactSmall: { color: "white", fontSize: 12 },
  impactValue: { color: "white", fontSize: 24, fontWeight: "bold" },
  buttonPrimary: { backgroundColor: "#16a34a", paddingVertical: 14, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  buttonPrimaryText: { color: "white", fontWeight: "bold" },
  bottomNav: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: "white", paddingBottom: 16, paddingTop: 8, borderTopColor: "#e2e8f0", borderTopWidth: 1, flexDirection: "row", justifyContent: "space-around", alignItems: "center" },
  navItem: { alignItems: "center", justifyContent: "center", width: 64 },
  navLabel: { fontSize: 10, marginTop: 2, fontWeight: "700" },
  fabWrapper: { width: 60, alignItems: "center", justifyContent: "center" },
  fabButton: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#16a34a", alignItems: "center", justifyContent: "center", marginTop: -40, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 8, elevation: 6 },
  alertOverlay: { flex: 1, backgroundColor: "rgba(15, 23, 42, 0.5)", justifyContent: "center", alignItems: "center" },
  alertCard: { width: "85%", backgroundColor: "white", borderRadius: 20, padding: 20, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 12, elevation: 8 },
  alertTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 8, color: "#111827" },
  alertMessage: { fontSize: 14, color: "#64748b", textAlign: "center", marginBottom: 14 },
  alertButton: { backgroundColor: "#16a34a", width: "100%", borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  alertButtonText: { color: "white", fontWeight: "bold" },
});