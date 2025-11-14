import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { generateMealPlanSchema, type GenerateMealPlanRequest, type MealPlan, type Meal } from "@shared/schema";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Sparkles, ChefHat, Clock } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";

function MealCard({ meal, mealType }: { meal: Meal; mealType: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="border-card-border">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl">{meal.name}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Clock className="h-3 w-3" />
              {meal.prepTime}
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{meal.calories}</div>
            <p className="text-xs text-muted-foreground">calories</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Badge variant="outline">P: {meal.protein}g</Badge>
          <Badge variant="outline">C: {meal.carbs}g</Badge>
          <Badge variant="outline">F: {meal.fats}g</Badge>
        </div>

        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full">
              {isOpen ? "Hide Details" : "Show Details"}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 mt-4">
            <div>
              <h4 className="font-semibold mb-2">Ingredients</h4>
              <ul className="list-disc list-inside space-y-1">
                {meal.ingredients.map((ingredient, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground">
                    {ingredient}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Instructions</h4>
              <ol className="list-decimal list-inside space-y-2">
                {meal.instructions.map((instruction, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground">
                    {instruction}
                  </li>
                ))}
              </ol>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}

function MealPlannerContent() {
  const { toast } = useToast();
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [calorieTarget, setCalorieTarget] = useState([2000]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<GenerateMealPlanRequest>({
    resolver: zodResolver(generateMealPlanSchema),
    defaultValues: {
      dietType: "non_vegetarian",
      weightGoal: "maintain",
      dailyCalorieTarget: 2000,
    },
  });

  const dietType = watch("dietType");
  const weightGoal = watch("weightGoal");

  const generateMutation = useMutation({
    mutationFn: async (data: GenerateMealPlanRequest) => {
      return await apiRequest<MealPlan>("POST", "/api/ai/meal-plan", data);
    },
    onSuccess: (data) => {
      setMealPlan(data);
      toast({
        title: "Meal plan generated!",
        description: "Your personalized meal plan is ready.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: GenerateMealPlanRequest) => {
    generateMutation.mutate(data);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold font-mono mb-2">AI Meal Planner</h1>
        <p className="text-muted-foreground">
          Get a personalized meal plan based on your preferences and goals
        </p>
      </div>

      <Card className="border-card-border">
        <CardHeader>
          <CardTitle>Configure Your Meal Plan</CardTitle>
          <CardDescription>
            Tell us about your preferences and goals
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Diet Type */}
            <div className="space-y-3">
              <Label>Diet Type</Label>
              <RadioGroup
                value={dietType}
                onValueChange={(value) =>
                  setValue("dietType", value as any)
                }
              >
                <div className="grid grid-cols-3 gap-4">
                  <Label
                    htmlFor="vegetarian"
                    className={`flex items-center justify-center rounded-lg border-2 p-4 cursor-pointer hover-elevate ${
                      dietType === "vegetarian"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem
                      value="vegetarian"
                      id="vegetarian"
                      className="sr-only"
                    />
                    <span className="text-sm font-medium">Vegetarian</span>
                  </Label>
                  <Label
                    htmlFor="non_vegetarian"
                    className={`flex items-center justify-center rounded-lg border-2 p-4 cursor-pointer hover-elevate ${
                      dietType === "non_vegetarian"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem
                      value="non_vegetarian"
                      id="non_vegetarian"
                      className="sr-only"
                    />
                    <span className="text-sm font-medium">Non-Vegetarian</span>
                  </Label>
                  <Label
                    htmlFor="vegan"
                    className={`flex items-center justify-center rounded-lg border-2 p-4 cursor-pointer hover-elevate ${
                      dietType === "vegan"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem
                      value="vegan"
                      id="vegan"
                      className="sr-only"
                    />
                    <span className="text-sm font-medium">Vegan</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Weight Goal */}
            <div className="space-y-3">
              <Label>Weight Goal</Label>
              <RadioGroup
                value={weightGoal}
                onValueChange={(value) =>
                  setValue("weightGoal", value as any)
                }
              >
                <div className="grid grid-cols-3 gap-4">
                  <Label
                    htmlFor="lose"
                    className={`flex items-center justify-center rounded-lg border-2 p-4 cursor-pointer hover-elevate ${
                      weightGoal === "lose"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem
                      value="lose"
                      id="lose"
                      className="sr-only"
                    />
                    <span className="text-sm font-medium">Lose Weight</span>
                  </Label>
                  <Label
                    htmlFor="maintain"
                    className={`flex items-center justify-center rounded-lg border-2 p-4 cursor-pointer hover-elevate ${
                      weightGoal === "maintain"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem
                      value="maintain"
                      id="maintain"
                      className="sr-only"
                    />
                    <span className="text-sm font-medium">Maintain</span>
                  </Label>
                  <Label
                    htmlFor="gain"
                    className={`flex items-center justify-center rounded-lg border-2 p-4 cursor-pointer hover-elevate ${
                      weightGoal === "gain"
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem
                      value="gain"
                      id="gain"
                      className="sr-only"
                    />
                    <span className="text-sm font-medium">Gain Weight</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Calorie Target */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Daily Calorie Target</Label>
                <span className="text-sm font-semibold text-primary">
                  {calorieTarget[0]} cal
                </span>
              </div>
              <Slider
                value={calorieTarget}
                onValueChange={(value) => {
                  setCalorieTarget(value);
                  setValue("dailyCalorieTarget", value[0]);
                }}
                min={1000}
                max={4000}
                step={100}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Recommended range: 1500-3000 calories
              </p>
            </div>

            <Button
              type="submit"
              className="w-full rounded-xl py-6"
              disabled={generateMutation.isPending}
              data-testid="button-generate-plan"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating your plan...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Meal Plan
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {mealPlan && (
        <div className="space-y-6">
          <Card className="border-card-border border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ChefHat className="h-5 w-5" />
                Your Personalized Meal Plan
              </CardTitle>
              <CardDescription>
                Total: {mealPlan.totalCalories} calories per day
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-4">Breakfast</h2>
              <MealCard meal={mealPlan.breakfast} mealType="breakfast" />
            </div>

            <div>
              <h2 className="text-2xl font-semibold mb-4">Lunch</h2>
              <MealCard meal={mealPlan.lunch} mealType="lunch" />
            </div>

            <div>
              <h2 className="text-2xl font-semibold mb-4">Dinner</h2>
              <MealCard meal={mealPlan.dinner} mealType="dinner" />
            </div>

            {mealPlan.snacks && mealPlan.snacks.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold mb-4">Snacks</h2>
                <div className="space-y-4">
                  {mealPlan.snacks.map((snack, idx) => (
                    <MealCard key={idx} meal={snack} mealType="snack" />
                  ))}
                </div>
              </div>
            )}
          </div>

          {mealPlan.shoppingList && mealPlan.shoppingList.length > 0 && (
            <Card className="border-card-border">
              <CardHeader>
                <CardTitle>Shopping List</CardTitle>
                <CardDescription>
                  Everything you need for this meal plan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="grid grid-cols-2 gap-2">
                  {mealPlan.shoppingList.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default function MealPlanner() {
  return (
    <ProtectedRoute>
      <MealPlannerContent />
    </ProtectedRoute>
  );
}
