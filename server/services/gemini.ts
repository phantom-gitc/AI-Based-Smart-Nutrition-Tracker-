import { GoogleGenAI } from "@google/genai";
import type { FoodAnalysis, MealPlan, GenerateMealPlanRequest } from "@shared/schema";

// Reference blueprint: javascript_gemini
// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeFoodWithAI(foodName: string): Promise<FoodAnalysis> {
  try {
    const prompt = `You are a professional nutritionist. Analyze the following food item and provide detailed nutritional information.

Food: ${foodName}

Please provide a JSON response with the following structure:
{
  "foodName": "standardized name of the food",
  "calories": total calories (number),
  "protein": protein in grams (number),
  "carbs": carbohydrates in grams (number),
  "fats": fats in grams (number),
  "servingSize": "typical serving size description",
  "healthRating": rating from 1-5 (number, where 5 is healthiest),
  "nutritionInsights": "brief insights about nutritional value and health benefits or concerns"
}

Be accurate and use standard serving sizes. If the food item is vague, make reasonable assumptions.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            foodName: { type: "string" },
            calories: { type: "number" },
            protein: { type: "number" },
            carbs: { type: "number" },
            fats: { type: "number" },
            servingSize: { type: "string" },
            healthRating: { type: "number" },
            nutritionInsights: { type: "string" },
          },
          required: [
            "foodName",
            "calories",
            "protein",
            "carbs",
            "fats",
            "servingSize",
            "healthRating",
            "nutritionInsights",
          ],
        },
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from Gemini AI");
    }

    const analysis: FoodAnalysis = JSON.parse(rawJson);
    return analysis;
  } catch (error) {
    console.error("Gemini AI analysis error:", error);
    throw new Error("Failed to analyze food with AI");
  }
}

export async function generateMealPlanWithAI(
  request: GenerateMealPlanRequest
): Promise<MealPlan> {
  try {
    const { dietType, weightGoal, dailyCalorieTarget, cuisine } = request;

    const dietDescription =
      dietType === "vegetarian"
        ? "vegetarian (no meat or fish)"
        : dietType === "vegan"
        ? "vegan (no animal products)"
        : "non-vegetarian (includes meat and fish)";

    const goalDescription =
      weightGoal === "lose"
        ? "weight loss (calorie deficit)"
        : weightGoal === "gain"
        ? "weight gain (calorie surplus)"
        : "weight maintenance";

    const prompt = `You are a professional nutritionist and meal planner. Create a complete daily meal plan with the following requirements:

- Diet Type: ${dietDescription}
- Goal: ${goalDescription}
- Daily Calorie Target: ${dailyCalorieTarget} calories
${cuisine ? `- Cuisine Preference: ${cuisine}` : ""}

Please provide a JSON response with a complete meal plan including:
- Breakfast, Lunch, Dinner
- 1-2 healthy snacks
- Each meal should have: name, calories, protein, carbs, fats, ingredients list, cooking instructions, and prep time
- Include a shopping list of all ingredients
- Total calories should be close to the target (within 100 calories)

Response format:
{
  "breakfast": {
    "name": "meal name",
    "calories": number,
    "protein": number,
    "carbs": number,
    "fats": number,
    "ingredients": ["ingredient 1", "ingredient 2"],
    "instructions": ["step 1", "step 2"],
    "prepTime": "time in minutes"
  },
  "lunch": { same structure },
  "dinner": { same structure },
  "snacks": [{ same structure }],
  "totalCalories": total for the day,
  "shoppingList": ["item 1", "item 2"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from Gemini AI");
    }

    const mealPlan: MealPlan = JSON.parse(rawJson);
    return mealPlan;
  } catch (error) {
    console.error("Gemini AI meal plan error:", error);
    throw new Error("Failed to generate meal plan with AI");
  }
}
