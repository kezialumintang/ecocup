import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useUIStore } from '../../store/useUIStore';
import { EcoHeader } from '../../components/EcoHeader';

export default function ImpactScreen() {
  const userId = useUIStore((state) => state.userId);
  const logs = useQuery(api.functions.logs.getUserLogs, { userId });
  const points = logs ? logs.reduce((acc, log) => acc + log.earnedPoints, 0) : 0;

  return (
    <View style={styles.container}>
      <EcoHeader points={points} />
      <View style={styles.content}>
        <Text style={styles.title}>Your Impact</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, color: '#64748b' }
});
