import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useUIStore } from '../../store/useUIStore';
import { Ionicons } from '@expo/vector-icons';
import { EcoHeader } from '../../components/EcoHeader';

const LEVELS = [
  { name: 'Eco Beginner', minPoints: 0 },
  { name: 'Eco Supporter', minPoints: 500 },
  { name: 'Eco Warrior', minPoints: 1500 },
];

export default function DashboardScreen() {
  const userId = useUIStore((state) => state.userId);
  const logs = useQuery(api.functions.logs.getUserLogs, { userId });

  const totals = useMemo(() => {
    if (!logs) return { plastic: 0, carbon: 0, points: 0, coffees: 0 };
    return logs.reduce((acc, log) => ({
      plastic: acc.plastic + log.plastic_grams,
      carbon: acc.carbon + log.carbon_grams,
      points: acc.points + log.earnedPoints,
      coffees: acc.coffees + log.quantity,
    }), { plastic: 0, carbon: 0, points: 0, coffees: 0 });
  }, [logs]);

  const currentLevelIndex = [...LEVELS].reverse().findIndex(l => totals.points >= l.minPoints);
  const realIndex = LEVELS.length - 1 - (currentLevelIndex >= 0 ? currentLevelIndex : LEVELS.length - 1);
  const currentLevel = LEVELS[realIndex];
  const nextLevel = LEVELS[realIndex + 1] || null;

  const pointsToNext = nextLevel ? nextLevel.minPoints - totals.points : 0;
  const progressPercent = nextLevel ? (totals.points / nextLevel.minPoints) * 100 : 100;

  return (
    <View style={styles.container}>
      <EcoHeader points={totals.points} />
      
      <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollPadding}>
        
        <View style={styles.levelCard}>
          <View style={styles.levelHeader}>
            <View>
              <Text style={styles.levelSubtitle}>Current Level</Text>
              <Text style={styles.levelTitle}>{currentLevel.name}</Text>
            </View>
            <Ionicons name="trophy-outline" size={40} color="#e2e8f0" />
          </View>
          
          <View style={styles.progressTrack}>
             <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>
          {nextLevel && (
             <Text style={styles.progressText}>{pointsToNext} pts to {nextLevel.name}</Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Your Impact</Text>
        
        <View style={styles.impactGrid}>
          <View style={[styles.impactCard, { backgroundColor: '#f0f9ff' }]}>
            <View style={styles.impactCardHeader}>
               <Ionicons name="water-outline" size={20} color="#0ea5e9" />
               <Text style={styles.impactCardLabel}>Plastic Saved</Text>
            </View>
            <Text style={styles.impactCardValue}>{totals.plastic.toFixed(0)}g</Text>
          </View>

          <View style={[styles.impactCard, { backgroundColor: '#f8fafc' }]}>
            <View style={styles.impactCardHeader}>
               <Ionicons name="cloudy-outline" size={20} color="#64748b" />
               <Text style={styles.impactCardLabel}>Est. CO2</Text>
            </View>
            <Text style={styles.impactCardValue}>{totals.carbon.toFixed(1)}g</Text>
          </View>
        </View>

        <View style={styles.totalCard}>
          <View style={styles.impactCardHeader}>
             <Ionicons name="cafe-outline" size={20} color="#d97706" />
             <Text style={styles.impactCardLabel}>Total Coffees Logged</Text>
          </View>
          <Text style={styles.impactCardValue}>{totals.coffees}</Text>
        </View>
        
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  scrollContent: {
    backgroundColor: '#fafaf9',
  },
  scrollPadding: {
    padding: 20,
    paddingBottom: 100,
  },
  levelCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  levelSubtitle: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  levelTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#334155',
  },
  progressTrack: {
    height: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#22c55e',
    borderRadius: 6,
  },
  progressText: {
    textAlign: 'right',
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  impactGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  impactCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
  },
  impactCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  impactCardLabel: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '600',
  },
  impactCardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  totalCard: {
    backgroundColor: '#fefce8',
    borderRadius: 16,
    padding: 20,
  }
});
