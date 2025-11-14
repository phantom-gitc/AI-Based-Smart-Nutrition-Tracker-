import { z } from "zod";

// User Schema and Types
export const insertUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1, "Name is required"),
  age: z.number().min(10).max(120).optional(),
  height: z.number().min(50).max(300).optional(), // in cm
  weight: z.number().min(20).max(500).optional(), // in kg
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]).optional(),
  dietType: z.enum(["vegetarian", "non_vegetarian", "vegan"]).optional(),
  weightGoal: z.enum(["lose", "maintain", "gain"]).optional(),
  dailyCalorieTarget: z.number().min(1000).max(5000).optional(),
  role: z.enum(["user", "admin"]).default("user"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  age: z.number().min(10).max(120).optional(),
  height: z.number().min(50).max(300).optional(),
  weight: z.number().min(20).max(500).optional(),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]).optional(),
  dietType: z.enum(["vegetarian", "non_vegetarian", "vegan"]).optional(),
  weightGoal: z.enum(["lose", "maintain", "gain"]).optional(),
  dailyCalorieTarget: z.number().min(1000).max(5000).optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginCredentials = z.infer<typeof loginSchema>;
export type UpdateProfile = z.infer<typeof updateProfileSchema>;

export interface User {
  _id: string;
  email: string;
  password: string;
  name: string;
  age?: number;
  height?: number;
  weight?: number;
  activityLevel?: "sedentary" | "light" | "moderate" | "active" | "very_active";
  dietType?: "vegetarian" | "non_vegetarian" | "vegan";
  weightGoal?: "lose" | "maintain" | "gain";
  dailyCalorieTarget?: number;
  role: "user" | "admin";
  createdAt: Date;
}

// Food Log Schema and Types
export const insertFoodLogSchema = z.object({
  foodName: z.string().min(1, "Food name is required"),
  calories: z.number().min(0, "Calories must be positive"),
  protein: z.number().min(0).optional(),
  carbs: z.number().min(0).optional(),
  fats: z.number().min(0).optional(),
  servingSize: z.string().optional(),
  date: z.string().optional(), // ISO date string
});

export type InsertFoodLog = z.infer<typeof insertFoodLogSchema>;

export interface FoodLog {
  _id: string;
  userId: string;
  foodName: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fats?: number;
  servingSize?: string;
  date: Date;
  createdAt: Date;
}

// AI Analysis Request/Response Types
export const analyzeFoodSchema = z.object({
  foodName: z.string().min(1, "Food name is required"),
});

export type AnalyzeFoodRequest = z.infer<typeof analyzeFoodSchema>;

export interface FoodAnalysis {
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  servingSize: string;
  healthRating: number; // 1-5 scale
  nutritionInsights: string;
}

// Meal Plan Schema and Types
export const generateMealPlanSchema = z.object({
  dietType: z.enum(["vegetarian", "non_vegetarian", "vegan"]),
  weightGoal: z.enum(["lose", "maintain", "gain"]),
  dailyCalorieTarget: z.number().min(1000).max(5000),
  cuisine: z.string().optional(),
});

export type GenerateMealPlanRequest = z.infer<typeof generateMealPlanSchema>;

export interface Meal {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
}

export interface MealPlan {
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snacks: Meal[];
  totalCalories: number;
  shoppingList: string[];
}

export interface MealPlanDocument {
  _id: string;
  userId: string;
  preferences: {
    dietType: string;
    weightGoal: string;
    dailyCalorieTarget: number;
    cuisine?: string;
  };
  plan: MealPlan;
  createdAt: Date;
}

// Dashboard Stats Type
export interface DashboardStats {
  todayCalories: number;
  targetCalories: number;
  weekAverage: number;
  streakDays: number;
  last7Days: Array<{
    date: string;
    calories: number;
  }>;
}
