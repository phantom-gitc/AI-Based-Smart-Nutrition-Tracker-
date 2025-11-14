import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { analyzeFoodSchema, type AnalyzeFoodRequest, type FoodAnalysis } from "@shared/schema";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Sparkles, Plus } from "lucide-react";
import { useLocation } from "wouter";

function AnalyzerContent() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AnalyzeFoodRequest>({
    resolver: zodResolver(analyzeFoodSchema),
  });

  const analyzeMutation = useMutation({
    mutationFn: async (data: AnalyzeFoodRequest) => {
      return await apiRequest<FoodAnalysis>("POST", "/api/ai/analyze", data);
    },
    onSuccess: (data) => {
      setAnalysis(data);
      toast({
        title: "Analysis complete!",
        description: "AI has analyzed your food successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addToLogMutation = useMutation({
    mutationFn: async () => {
      if (!analysis) return;
      return await apiRequest("POST", "/api/logs", {
        foodName: analysis.foodName,
        calories: analysis.calories,
        protein: analysis.protein,
        carbs: analysis.carbs,
        fats: analysis.fats,
        servingSize: analysis.servingSize,
      });
    },
    onSuccess: () => {
      toast({
        title: "Added to logs!",
        description: "Food has been added to your daily log.",
      });
      setLocation("/logs");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to add",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AnalyzeFoodRequest) => {
    analyzeMutation.mutate(data);
  };

  const exampleFoods = [
    "1 cup of brown rice",
    "Grilled chicken breast 150g",
    "Medium-sized apple",
    "Greek yogurt with berries",
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold font-mono mb-2">AI Food Analyzer</h1>
        <p className="text-muted-foreground">
          Enter a food item and let AI calculate its nutritional value
        </p>
      </div>

      <Card className="border-card-border">
        <CardHeader>
          <CardTitle>Analyze Food</CardTitle>
          <CardDescription>
            Describe what you ate and get instant nutritional information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Input
                placeholder="e.g., 2 slices of whole wheat toast with avocado"
                className="text-base"
                data-testid="input-food-name"
                {...register("foodName")}
              />
              {errors.foodName && (
                <p className="text-sm text-destructive">{errors.foodName.message}</p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <p className="text-sm text-muted-foreground w-full mb-1">
                Try these examples:
              </p>
              {exampleFoods.map((food) => (
                <Badge
                  key={food}
                  variant="outline"
                  className="cursor-pointer hover-elevate"
                  onClick={() => {
                    reset({ foodName: food });
                  }}
                >
                  {food}
                </Badge>
              ))}
            </div>

            <Button
              type="submit"
              className="w-full rounded-xl py-6"
              disabled={analyzeMutation.isPending}
              data-testid="button-analyze"
            >
              {analyzeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Analyze with AI
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {analysis && (
        <Card className="border-card-border border-primary/20">
          <CardHeader>
            <CardTitle className="text-2xl">{analysis.foodName}</CardTitle>
            <CardDescription>AI-powered nutritional analysis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Primary Calorie Display */}
            <div className="text-center py-6">
              <div className="text-6xl font-bold text-primary" data-testid="text-calories">
                {analysis.calories}
              </div>
              <p className="text-lg text-muted-foreground mt-2">Calories</p>
              <p className="text-sm text-muted-foreground mt-1">
                Serving size: {analysis.servingSize}
              </p>
            </div>

            {/* Macros Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold" data-testid="text-protein">
                  {analysis.protein}g
                </div>
                <p className="text-sm text-muted-foreground mt-1">Protein</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold" data-testid="text-carbs">
                  {analysis.carbs}g
                </div>
                <p className="text-sm text-muted-foreground mt-1">Carbs</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold" data-testid="text-fats">
                  {analysis.fats}g
                </div>
                <p className="text-sm text-muted-foreground mt-1">Fats</p>
              </div>
            </div>

            {/* Health Rating */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Health Rating</span>
                <span className="text-sm text-muted-foreground">
                  {analysis.healthRating}/5
                </span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${(analysis.healthRating / 5) * 100}%` }}
                />
              </div>
            </div>

            {/* Nutrition Insights */}
            <div className="space-y-2">
              <h3 className="font-semibold">Nutrition Insights</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {analysis.nutritionInsights}
              </p>
            </div>

            {/* Add to Log Button */}
            <Button
              onClick={() => addToLogMutation.mutate()}
              disabled={addToLogMutation.isPending}
              className="w-full rounded-xl"
              data-testid="button-add-to-log"
            >
              {addToLogMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding to log...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add to Food Log
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function Analyzer() {
  return (
    <ProtectedRoute>
      <AnalyzerContent />
    </ProtectedRoute>
  );
}
