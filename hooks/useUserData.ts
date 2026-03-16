import { useQuery } from "convex/react";

export type UserProfileData = {
  user: {
    fullName: string;
    email: string;
    totalPoints: number;
    totalPlasticGrams: number;
    totalCO2Grams: number;
    currentLevel: string;
  };
  badges: Array<{ _id: string; title: string; description: string; requiredPoints: number; icon: string }>;
};

export function useUserData(userId: string | null) {
  if (!userId) {
    return { user: null, badges: [], isLoading: false, error: null };
  }

  const { data, isLoading, error } = useQuery<any>("getUserProfile", userId);

  return {
    user: (data as UserProfileData | undefined)?.user ?? null,
    badges: (data as UserProfileData | undefined)?.badges ?? [],
    isLoading,
    error,
  };
}
