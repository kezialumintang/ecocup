import React from "react";
import { ScrollView, View, Text, ActivityIndicator } from "react-native";
import { useQuery } from "convex/react";
import { useLocalSearchParams } from "expo-router";
import { format } from "date-fns";
import { LineChart } from "react-native-chart-kit";
import { useUserData } from "../hooks/useUserData";
import { useUIStore } from "../store/useUIStore";

export default function DashboardScreen() {
  const params = useLocalSearchParams();
  const userId = typeof params.userId === "string" ? params.userId : null;

  if (!userId) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>User ID tidak ditemukan pada route. Pastikan login berhasil.</Text>
      </View>
    );
  }

  const { user, badges, isLoading: profileLoading } = useUserData(userId);
  const { isOffline } = useUIStore();
  const { data, isLoading } = useQuery<any>("getStats", userId);

  if (profileLoading || isLoading) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  const stats = data as {
    weeklyPlastic: number;
    weeklyCO2: number;
    weeklyPoints: number;
    recentConsumptions: Array<{ timestamp: number; amount: number; usingTumbler: boolean }>;
  };

  const recommendations = useQuery<any>("getRecommendation", userId).data;

  return (
    <ScrollView className="flex-1 bg-white p-4">
      <Text className="text-xl font-bold mb-3">EcoCup Dashboard</Text>
      <Text className="text-sm text-gray-500">Level: {user?.currentLevel}</Text>
      <Text className="text-sm text-gray-500">Total Poin: {user?.totalPoints}</Text>

      <View className="bg-green-100 p-3 rounded-lg mt-3 mb-2">
        <Text className="text-base">Minggu ini</Text>
        <Text>Plastik: {stats.weeklyPlastic} g</Text>
        <Text>CO2: {stats.weeklyCO2} g</Text>
        <Text>Poin: {stats.weeklyPoints}</Text>
      </View>

      <LineChart
        data={{
          labels: stats.recentConsumptions.slice(0, 7).map((item) =>
            format(new Date(item.timestamp), "dd/MM")
          ),
          datasets: [{ data: stats.recentConsumptions.slice(0, 7).map((x) => x.amount) }],
        }}
        width={320}
        height={220}
        chartConfig={{
          backgroundGradientFrom: "#eff6ff",
          backgroundGradientTo: "#dbeafe",
          color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
        }}
        style={{ borderRadius: 16 }}
      />

      <View className="mt-3">
        <Text className="text-lg font-semibold">Rekomendasi</Text>
        {(recommendations?.recommendations as string[] | undefined)?.map((item, i) => (
          <Text key={i} className="mt-1">{`• ${item}`}</Text>
        ))}
      </View>

      <View className="mt-4">
        <Text className="text-lg font-semibold">Badge</Text>
        {badges.map((badge) => (
          <View key={(badge as any)._id} className="mt-1 px-2 py-1 border rounded">
            <Text className="font-medium">{(badge as any).title}</Text>
            <Text className="text-xs">{(badge as any).description}</Text>
          </View>
        ))}
      </View>

      {isOffline && (
        <Text className="text-red-500 mt-2">Mode offline: data akan sinkron saat online.</Text>
      )}
    </ScrollView>
  );
}
