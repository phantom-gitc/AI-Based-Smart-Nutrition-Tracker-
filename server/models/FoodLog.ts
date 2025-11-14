import mongoose, { Schema, Document } from "mongoose";

export interface IFoodLog extends Document {
  userId: mongoose.Types.ObjectId;
  foodName: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fats?: number;
  servingSize?: string;
  date: Date;
  createdAt: Date;
}

const foodLogSchema = new Schema<IFoodLog>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  foodName: {
    type: String,
    required: true,
  },
  calories: {
    type: Number,
    required: true,
  },
  protein: Number,
  carbs: Number,
  fats: Number,
  servingSize: String,
  date: {
    type: Date,
    default: Date.now,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient querying by user and date
foodLogSchema.index({ userId: 1, date: -1 });

export const FoodLog = mongoose.model<IFoodLog>("FoodLog", foodLogSchema);
