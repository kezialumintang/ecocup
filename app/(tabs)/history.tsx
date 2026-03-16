import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useUIStore } from '../../store/useUIStore';
import { Ionicons } from '@expo/vector-icons';
import { EcoHeader } from '../../components/EcoHeader';

export default function HistoryScreen() {
  const userId = useUIStore((state) => state.userId);
  const logs = useQuery(api.functions.logs.getUserLogs, { userId });
  
  // Calculate points to pass to header
  const points = logs ? logs.reduce((acc, log) => acc + log.earnedPoints, 0) : 0;

  return (
    <View style={styles.container}>
      <EcoHeader points={points} />
      {(!logs || logs.length === 0) ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="cube-outline" size={60} color="#cbd5e1" />
          </View>
          <Text style={styles.emptyTitle}>Belum ada riwayat ngopi.</Text>
          <Text style={styles.emptySubtitle}>Catat kopimu hari ini untuk mulai membangun kebiasaan baik!</Text>
        </View>
      ) : (
        <View style={{flex: 1, padding: 20}}>
          {logs.map((log, index) => (
             <View key={index} style={styles.logCard}>
               <Text>Kopi: {log.quantity} | Kemasan: {log.packaging}</Text>
               <Text>+{log.earnedPoints} pts</Text>
             </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#ffffff'
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#94a3b8',
    marginBottom: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
  },
  logCard: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  }
});
