import mongoose from "mongoose";
import { User, IUser } from "../models/User";
import { FoodLog, IFoodLog } from "../models/FoodLog";
import { MealPlan, IMealPlan } from "../models/MealPlan";
import { inMemoryStorage } from "./in-memory";

let usingMongoDB = false;

export function setMongoDBStatus(status: boolean) {
  usingMongoDB = status;
}

export function isUsingMongoDB(): boolean {
  return usingMongoDB && mongoose.connection.readyState === 1;
}

// Helper to sanitize user objects
function sanitizeUser(user: any) {
  if (!user) return null;
  
  const userObj = user.toObject ? user.toObject() : { ...user };
  delete userObj.password;
  return userObj;
}

// User operations
export async function createUser(userData: any) {
  if (isUsingMongoDB()) {
    const user = new User(userData);
    await user.save();
    return sanitizeUser(user);
  }
  const user = await inMemoryStorage.createUser(userData);
  return sanitizeUser(user);
}

// Internal function to get user WITH password for auth
async function findUserByEmailWithPassword(email: string) {
  if (isUsingMongoDB()) {
    return await User.findOne({ email: email.toLowerCase() });
  }
  return await inMemoryStorage.findUserByEmail(email);
}

export async function findUserByEmail(email: string) {
  const user = await findUserByEmailWithPassword(email);
  return sanitizeUser(user);
}

export async function findUserById(id: string) {
  if (isUsingMongoDB()) {
    const user = await User.findById(id);
    return sanitizeUser(user);
  }
  const user = await inMemoryStorage.findUserById(id);
  return sanitizeUser(user);
}

export async function updateUser(id: string, updates: any) {
  // Never allow password changes through this method
  const safeUpdates = { ...updates };
  delete safeUpdates.password;
  delete safeUpdates.role; // Also prevent role escalation
  
  if (isUsingMongoDB()) {
    const user = await User.findByIdAndUpdate(id, safeUpdates, {
      new: true,
      runValidators: true,
    });
    return sanitizeUser(user);
  }
  const user = await inMemoryStorage.updateUser(id, safeUpdates);
  return sanitizeUser(user);
}

export async function comparePassword(user: any, password: string): Promise<boolean> {
  // Fetch user with password for comparison (user param is sanitized)
  if (isUsingMongoDB()) {
    const userWithPassword = await User.findById(user._id);
    if (userWithPassword && userWithPassword.comparePassword) {
      return await userWithPassword.comparePassword(password);
    }
    return false;
  }
  
  // For in-memory, use internal method that returns user WITH password
  const userWithPassword = await inMemoryStorage.findUserByIdWithPassword(user._id);
  if (!userWithPassword) return false;
  return await inMemoryStorage.comparePassword(userWithPassword, password);
}

export async function countUsers(): Promise<number> {
  if (isUsingMongoDB()) {
    return await User.countDocuments();
  }
  return await inMemoryStorage.countUsers();
}

export async function getAllUsers() {
  if (isUsingMongoDB()) {
    const users = await User.find({}).select("-password").sort({ createdAt: -1 }).limit(100);
    return users.map(u => u.toObject ? u.toObject() : u);
  }
  const users = await inMemoryStorage.getAllUsers();
  // Remove passwords from in-memory storage users too
  return users.map(u => {
    const sanitized = { ...u };
    delete sanitized.password;
    return sanitized;
  });
}

// FoodLog operations
export async function createFoodLog(logData: any) {
  if (isUsingMongoDB()) {
    const log = new FoodLog(logData);
    await log.save();
    return log;
  }
  return await inMemoryStorage.createFoodLog(logData);
}

export async function findFoodLogsByUser(userId: string, limit: number = 100) {
  if (isUsingMongoDB()) {
    return await FoodLog.find({ userId }).sort({ date: -1 }).limit(limit);
  }
  return await inMemoryStorage.findFoodLogsByUser(userId, limit);
}

export async function findFoodLogsByUserAndDate(userId: string, startDate: Date) {
  if (isUsingMongoDB()) {
    return await FoodLog.find({ userId, date: { $gte: startDate } });
  }
  return await inMemoryStorage.findFoodLogsByUserAndDate(userId, startDate);
}

export async function deleteFoodLog(id: string, userId: string) {
  if (isUsingMongoDB()) {
    return await FoodLog.findOneAndDelete({ _id: id, userId });
  }
  const deleted = await inMemoryStorage.deleteFoodLog(id, userId);
  return deleted ? { _id: id } : null;
}

export async function countFoodLogs(): Promise<number> {
  if (isUsingMongoDB()) {
    return await FoodLog.countDocuments();
  }
  return await inMemoryStorage.countFoodLogs();
}

export async function getActiveUserIds(date: Date): Promise<string[]> {
  if (isUsingMongoDB()) {
    return await FoodLog.distinct("userId", { date: { $gte: date } });
  }
  return await inMemoryStorage.getActiveUserIds(date);
}

// MealPlan operations
export async function createMealPlan(planData: any) {
  if (isUsingMongoDB()) {
    const plan = new MealPlan(planData);
    await plan.save();
    return plan;
  }
  return await inMemoryStorage.createMealPlan(planData);
}

export async function countMealPlans(): Promise<number> {
  if (isUsingMongoDB()) {
    return await MealPlan.countDocuments();
  }
  return await inMemoryStorage.countMealPlans();
}
