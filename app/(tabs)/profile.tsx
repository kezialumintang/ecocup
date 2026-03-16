import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useUIStore } from '../../store/useUIStore';
import { EcoHeader } from '../../components/EcoHeader';

const LEVELS = [
  { name: 'Eco Beginner', minPoints: 0 },
  { name: 'Eco Supporter', minPoints: 500 },
  { name: 'Eco Warrior', minPoints: 1500 },
];

export default function ProfileScreen() {
  const userId = useUIStore((state) => state.userId);
  const logs = useQuery(api.functions.logs.getUserLogs, { userId });
  
  const points = logs ? logs.reduce((acc, log) => acc + log.earnedPoints, 0) : 0;
  const coffees = logs ? logs.reduce((acc, log) => acc + log.quantity, 0) : 0;
  
  const currentLevelIndex = [...LEVELS].reverse().findIndex(l => points >= l.minPoints);
  const realIndex = LEVELS.length - 1 - (currentLevelIndex >= 0 ? currentLevelIndex : LEVELS.length - 1);
  const currentLevel = LEVELS[realIndex];

  return (
    <View style={styles.container}>
      <EcoHeader points={points} />
      
      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>JD</Text>
          </View>
        </View>
        
        <Text style={styles.name}>John Doe</Text>
        
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{currentLevel.name}</Text>
        </View>
      </View>
      
      <View style={styles.statsSection}>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Total Log Kopi</Text>
          <Text style={styles.statValue}>{coffees} kali</Text>
        </View>
        
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Total Poin</Text>
          <Text style={styles.statValue}>{points} pts</Text>
        </View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#38bdf8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#38bdf8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff'
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  badge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  badgeText: {
    color: '#64748b',
    fontWeight: '600',
    fontSize: 14,
  },
  statsSection: {
    paddingHorizontal: 20,
    gap: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statLabel: {
    fontSize: 16,
    color: '#475569',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  }
});
