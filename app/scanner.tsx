import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState, useRef } from 'react';
import { Button, StyleSheet, Text, View, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Inisialisasi Gemini API
const genAI = new GoogleGenerativeAI(process.env.EXPO_PUBLIC_GEMINI_API_KEY || '');

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const router = useRouter();

  if (!permission) return <View style={styles.container} />;
  
  if (!permission.granted) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.message}>Kami butuh izin untuk menggunakan kamera</Text>
        <Button onPress={requestPermission} title="Izinkan Kamera" />
      </View>
    );
  }

  const takePictureAndAnalyze = async () => {
    if (!cameraRef.current) return;
    setIsProcessing(true);
    
    try {
      // 1. Ambil foto dalam format base64
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
      
      if (!photo?.base64) throw new Error("Gagal mengambil foto");

      // 2. Siapkan model Gemini (Gemini 2.5 Flash cocok untuk vision cepat)
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      
      const prompt = `
        Analisis gambar ini. Ini adalah wadah minuman jenis apa? 
        Jawab HANYA dengan SATU KATA dari daftar berikut:
        - "plastic" (jika itu gelas plastik sekali pakai)
        - "paper" (jika itu gelas kertas / paper cup)
        - "tumbler" (jika itu botol minum, tumbler, mug, atau wadah bisa dipakai ulang)
        - "none" (jika tidak ada wadah minuman).
      `;

      // 3. Kirim ke Gemini
      const result = await model.generateContent([
        prompt,
        { inlineData: { data: photo.base64, mimeType: "image/jpeg" } }
      ]);

      const responseText = result.response.text().trim().toLowerCase();
      
      let packagingDetected = 'plastic'; // Default
      if (responseText.includes('paper')) packagingDetected = 'paper';
      else if (responseText.includes('tumbler') || responseText.includes('mug')) packagingDetected = 'tumbler';

      // 4. Tampilkan hasil
      Alert.alert(
        "AI Berhasil Mendeteksi!",
        `Gemini AI mendeteksi kemasan: ${packagingDetected.toUpperCase()}\n\nLanjut simpan data?`,
        [
          { text: "Ulangi", style: "cancel" },
          {
            text: "Lanjut",
            onPress: () => {
              // Bawa hasil AI ke halaman form
              router.replace({
                pathname: '/add',
                params: { autoPackaging: packagingDetected }
              });
            }
          }
        ]
      );

    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Gagal menghubungi Gemini AI. Pastikan API Key Anda benar dan ada koneksi internet.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing="back" ref={cameraRef}>
        <View style={styles.overlay}>
          <View style={styles.scanBox} />
          
          <Text style={styles.scanText}>
            {isProcessing ? "Gemini sedang menganalisis..." : "Arahkan kamera ke gelas kopimu"}
          </Text>
          
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()} disabled={isProcessing}>
              <Text style={styles.cancelBtnText}>Batal</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.captureBtn, isProcessing && { opacity: 0.5 }]} 
              onPress={takePictureAndAnalyze} 
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.captureBtnText}>Deteksi AI</Text>
              )}
            </TouchableOpacity>
          </View>

        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  message: { textAlign: 'center', marginBottom: 20, fontSize: 16 },
  camera: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  scanBox: { width: 300, height: 400, borderWidth: 2, borderColor: '#3b82f6', borderStyle: 'dashed', borderRadius: 20, marginBottom: 20 },
  scanText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginBottom: 40, textAlign: 'center' },
  actionRow: { flexDirection: 'row', gap: 20 },
  cancelBtn: { padding: 15, backgroundColor: '#ef4444', borderRadius: 30, width: 100, alignItems: 'center', justifyContent: 'center' },
  cancelBtnText: { color: 'white', fontWeight: 'bold' },
  captureBtn: { padding: 15, backgroundColor: '#3b82f6', borderRadius: 30, width: 150, alignItems: 'center', justifyContent: 'center', elevation: 5 },
  captureBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});
