import { Stack } from 'expo-router';
import { ConvexProvider, ConvexReactClient } from 'convex/react';

// Inisialisasi koneksi Convex menggunakan URL dari file .env
const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!);

export default function RootLayout() {
  return (
    <ConvexProvider client={convex}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="scanner" options={{ title: 'Kamera AI', presentation: 'modal' }} />
      </Stack>
    </ConvexProvider>
  );
}