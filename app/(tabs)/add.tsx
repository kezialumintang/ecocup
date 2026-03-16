import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useUIStore } from '../../store/useUIStore';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { EcoHeader } from '../../components/EcoHeader';

const PLASTIC_GRAMS_PER_CUP = 10;
const CO2_FACTOR = 6;

export default function AddScreen() {
  const router = useRouter();
  const { autoPackaging } = useLocalSearchParams<{ autoPackaging?: string }>();

  const userId = useUIStore((state) => state.userId);
  const logs = useQuery(api.functions.logs.getUserLogs, { userId });
  const addLog = useMutation(api.functions.logs.addLog);

  const [quantity, setQuantity] = useState(1);
  const [packaging, setPackaging] = useState('Gelas Plastik');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (autoPackaging) {
      if (autoPackaging === 'plastic') setPackaging('Gelas Plastik');
      if (autoPackaging === 'paper') setPackaging('Gelas Kertas');
      if (autoPackaging === 'tumbler') setPackaging('Tumbler Sendiri');
    }
  }, [autoPackaging]);

  const handleSave = async () => {
    setIsSubmitting(true);
    let plasticMultiplier = packaging === 'Gelas Plastik' ? 1 : packaging === 'Gelas Kertas' ? 0.3 : 0;
    const plastic_grams = quantity * PLASTIC_GRAMS_PER_CUP * plasticMultiplier;
    const carbon_grams = plastic_grams * CO2_FACTOR;

    let earnedPoints = 5;
    if (packaging === 'Tumbler Sendiri' || packaging === 'Dine In (Mug)') earnedPoints += 20;
    if (packaging === 'Gelas Kertas') earnedPoints += 8;

    try {
      await addLog({
        userId, 
        quantity, 
        packaging: packaging === 'Gelas Plastik' ? 'plastic' : packaging === 'Gelas Kertas' ? 'paper' : packaging === 'Tumbler Sendiri' ? 'tumbler' : 'mug', 
        plastic_grams, 
        carbon_grams, 
        earnedPoints
      });
      setQuantity(1);
      setPackaging('Gelas Plastik');
      router.push('/');
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan data.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const plasticMultiplier = packaging === 'Gelas Plastik' ? 1 : packaging === 'Gelas Kertas' ? 0.3 : 0;
  const estimatedPlastic = (quantity * PLASTIC_GRAMS_PER_CUP * plasticMultiplier).toFixed(1);
  const estimatedCO2 = (quantity * PLASTIC_GRAMS_PER_CUP * plasticMultiplier * CO2_FACTOR).toFixed(1);

  const points = logs ? logs.reduce((acc, log) => acc + log.earnedPoints, 0) : 0;

  return (
    <View style={styles.container}>
      <EcoHeader points={points} />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.pageTitle}>Log Coffee</Text>
        
        <TouchableOpacity style={styles.scanBtn} onPress={() => router.push('/scanner')}>
          <Ionicons name="camera-outline" size={24} color="white" />
          <Text style={styles.scanBtnText}>Scan Gelas dengan AI</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Berapa Gelas?</Text>
          <View style={styles.counterRow}>
            <TouchableOpacity style={styles.counterBtn} onPress={() => setQuantity(Math.max(1, quantity - 1))}>
              <Text style={styles.counterBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qtyText}>{quantity}</Text>
            <TouchableOpacity style={styles.counterBtn} onPress={() => setQuantity(quantity + 1)}>
              <Text style={styles.counterBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Jenis Kemasan</Text>
          <View style={styles.optionsGrid}>
            {['Gelas Plastik', 'Gelas Kertas', 'Tumbler Sendiri', 'Dine In (Mug)'].map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.optionBtn, packaging === type && styles.optionBtnActive]}
                onPress={() => setPackaging(type)}
              >
                <Text style={[styles.optionText, packaging === type && styles.optionTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.estimationCard}>
          <Text style={styles.estimationTitle}>Estimasi Jejak Karbon</Text>
          <View style={styles.estimationRow}>
            <View>
              <Text style={styles.estimationLabel}>Plastik</Text>
              <Text style={styles.estimationValue}>{estimatedPlastic}g</Text>
            </View>
            <View>
              <Text style={[styles.estimationLabel, {textAlign: 'right'}]}>CO2</Text>
              <Text style={[styles.estimationValue, {color: '#f97316', textAlign: 'right'}]}>{estimatedCO2}g</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.saveBtn, isSubmitting && { opacity: 0.7 }]} 
          onPress={handleSave} 
          disabled={isSubmitting}
        >
          <Ionicons name="add-circle-outline" size={20} color="white" style={{marginRight: 8}} />
          <Text style={styles.saveBtnText}>
            {isSubmitting ? 'Menyimpan...' : 'Simpan Log'}
          </Text>
        </TouchableOpacity>
        
        <View style={{height: 40}} /> 
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 20 },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 20,
  },
  scanBtn: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  scanBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 10,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 16,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    borderRadius: 12,
    overflow: 'hidden',
  },
  counterBtn: {
    backgroundColor: '#f8fafc',
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  counterBtnText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#334155',
  },
  qtyText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionBtn: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: '#f8fafc',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  optionBtnActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
  },
  optionText: {
    color: '#64748b',
    fontWeight: '600',
    fontSize: 14,
  },
  optionTextActive: {
    color: '#1d4ed8',
  },
  estimationCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  estimationTitle: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },
  estimationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  estimationLabel: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 4,
  },
  estimationValue: {
    color: '#f87171',
    fontSize: 24,
    fontWeight: 'bold',
  },
  saveBtn: {
    backgroundColor: '#22c55e',
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  }
});
