import React from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useUserData } from "../hooks/useUserData";

export default function ProfileScreen() {
  const params = useLocalSearchParams();
  const userId = typeof params.userId === "string" ? params.userId : null;
  const { user, badges, isLoading } = useUserData(userId);

  if (!userId) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>User tidak terdeteksi. Pastikan route membawa userId.</Text>
      </View>
    );
  }

  if (isLoading) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  if (!user) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>Profil tidak ditemukan</Text>
      </View>
    );
  }

  return (
    <ScrollView className="p-4 bg-white">
      <Text className="text-2xl font-bold">{user.fullName}</Text>
      <Text>Email: {user.email}</Text>
      <Text>Level: {user.currentLevel}</Text>
      <Text>Poin: {user.totalPoints}</Text>
      <Text>Plastik terakumulasi: {user.totalPlasticGrams}g</Text>
      <Text>CO2 terakumulasi: {user.totalCO2Grams}g</Text>

      <View className="mt-4">
        <Text className="text-lg font-semibold">Badge</Text>
        {badges.length === 0 && <Text>Belum ada badge.</Text>}
        {badges.map((badge: any) => (
          <View key={badge._id} className="mt-2 p-3 border rounded">
            <Text className="font-semibold">{badge.title}</Text>
            <Text className="text-sm">{badge.description}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
