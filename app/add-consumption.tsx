import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { useMutation } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function AddConsumptionForm() {
  const params = useLocalSearchParams();
  const userId = typeof params.userId === "string" ? params.userId : null;
  const router = useRouter();
  const addConsumption = useMutation<any>("addConsumption");

  const [amount, setAmount] = useState("");
  const [usingTumbler, setUsingTumbler] = useState(false);
  const [notes, setNotes] = useState("");

  const submit = async () => {
    if (!userId) {
      Alert.alert("Error", "User ID tidak valid. Periksa sesi login Anda.");
      return;
    }

    const value = Number(amount);
    if (Number.isNaN(value) || value <= 0) {
      Alert.alert("Validasi", "Silakan masukkan jumlah kopi yang valid");
      return;
    }

    try {
      await addConsumption({
        userId: String(userId),
        amount: value,
        usingTumbler,
        notes: notes.trim() || null,
      });
      Alert.alert("Sukses", "Catatan konsumsi berhasil ditambahkan");
      router.back();
    } catch (error) {
      Alert.alert("Error", (error as Error).message);
    }
  };

  return (
    <View className="p-4 bg-white flex-1">
      <Text className="text-xl font-bold mb-3">Tambah Konsumsi</Text>
      <TextInput
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
        placeholder="Jumlah cangkir"
        className="border p-2 rounded mb-3"
      />
      <View className="flex-row items-center mb-3">
        <Text className="mr-2">Pakai tumbler</Text>
        <TouchableOpacity
          onPress={() => setUsingTumbler((prev) => !prev)}
          className="bg-blue-500 px-3 py-1 rounded"
        >
          <Text className="text-white">{usingTumbler ? "Ya" : "Tidak"}</Text>
        </TouchableOpacity>
      </View>
      <TextInput
        value={notes}
        onChangeText={setNotes}
        placeholder="Catatan (opsional)"
        className="border p-2 rounded mb-3"
      />
      <TouchableOpacity onPress={submit} className="bg-green-500 p-3 rounded">
        <Text className="text-white font-bold text-center">Simpan</Text>
      </TouchableOpacity>
    </View>
  );
}
