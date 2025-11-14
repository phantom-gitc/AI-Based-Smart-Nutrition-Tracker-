import mongoose, { Schema, Document } from "mongoose";

export interface IMealPlan extends Document {
  userId: mongoose.Types.ObjectId;
  preferences: {
    dietType: string;
    weightGoal: string;
    dailyCalorieTarget: number;
    cuisine?: string;
  };
  plan: any; // Will store the complete meal plan object
  createdAt: Date;
}

const mealPlanSchema = new Schema<IMealPlan>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  preferences: {
    dietType: String,
    weightGoal: String,
    dailyCalorieTarget: Number,
    cuisine: String,
  },
  plan: Schema.Types.Mixed,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const MealPlan = mongoose.model<IMealPlan>("MealPlan", mealPlanSchema);
