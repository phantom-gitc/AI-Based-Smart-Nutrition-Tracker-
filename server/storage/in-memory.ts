// In-memory storage implementation for when MongoDB is not available
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { startOfDay } from "date-fns";

interface User {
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

interface FoodLog {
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

interface MealPlan {
  _id: string;
  userId: string;
  preferences: any;
  plan: any;
  createdAt: Date;
}

class InMemoryStorage {
  private users: Map<string, User> = new Map();
  private foodLogs: Map<string, FoodLog> = new Map();
  private mealPlans: Map<string, MealPlan> = new Map();

  // User methods
  async createUser(userData: any): Promise<User> {
    const id = randomUUID();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    const user: User = {
      _id: id,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      name: userData.name,
      age: userData.age,
      height: userData.height,
      weight: userData.weight,
      activityLevel: userData.activityLevel,
      dietType: userData.dietType,
      weightGoal: userData.weightGoal,
      dailyCalorieTarget: userData.dailyCalorieTarget || 2000,
      role: userData.role || "user",
      createdAt: new Date(),
    };

    this.users.set(id, user);
    return user;
  }

  async findUserByEmail(email: string): Promise<User | null> {
    const lowerEmail = email.toLowerCase();
    for (const user of this.users.values()) {
      if (user.email === lowerEmail) {
        return user;
      }
    }
    return null;
  }

  async findUserById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  // Internal method for auth - returns user WITH password
  async findUserByIdWithPassword(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async updateUser(id: string, updates: any): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) return null;

    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async comparePassword(user: User, candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, user.password);
  }

  async countUsers(): Promise<number> {
    return this.users.size;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  // FoodLog methods
  async createFoodLog(logData: any): Promise<FoodLog> {
    const id = randomUUID();
    const log: FoodLog = {
      _id: id,
      userId: logData.userId,
      foodName: logData.foodName,
      calories: logData.calories,
      protein: logData.protein,
      carbs: logData.carbs,
      fats: logData.fats,
      servingSize: logData.servingSize,
      date: logData.date || new Date(),
      createdAt: new Date(),
    };

    this.foodLogs.set(id, log);
    return log;
  }

  async findFoodLogsByUser(userId: string, limit: number = 100): Promise<FoodLog[]> {
    const logs = Array.from(this.foodLogs.values())
      .filter((log) => log.userId === userId)
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, limit);
    return logs;
  }

  async findFoodLogsByUserAndDate(
    userId: string,
    startDate: Date
  ): Promise<FoodLog[]> {
    return Array.from(this.foodLogs.values()).filter(
      (log) => log.userId === userId && log.date >= startDate
    );
  }

  async deleteFoodLog(id: string, userId: string): Promise<boolean> {
    const log = this.foodLogs.get(id);
    if (!log || log.userId !== userId) return false;
    return this.foodLogs.delete(id);
  }

  async countFoodLogs(): Promise<number> {
    return this.foodLogs.size;
  }

  async getActiveUserIds(date: Date): Promise<string[]> {
    const userIds = new Set<string>();
    for (const log of this.foodLogs.values()) {
      if (log.date >= date) {
        userIds.add(log.userId);
      }
    }
    return Array.from(userIds);
  }

  // MealPlan methods
  async createMealPlan(planData: any): Promise<MealPlan> {
    const id = randomUUID();
    const plan: MealPlan = {
      _id: id,
      userId: planData.userId,
      preferences: planData.preferences,
      plan: planData.plan,
      createdAt: new Date(),
    };

    this.mealPlans.set(id, plan);
    return plan;
  }

  async countMealPlans(): Promise<number> {
    return this.mealPlans.size;
  }
}

export const inMemoryStorage = new InMemoryStorage();
