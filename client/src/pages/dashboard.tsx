import { useQuery } from "@tanstack/react-query";
import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import type { DashboardStats } from "@shared/schema";
import { Activity, Flame, Target, TrendingUp } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

function DashboardContent() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-5 w-48" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  const todayProgress = stats ? (stats.todayCalories / stats.targetCalories) * 100 : 0;
  const remainingCalories = stats ? stats.targetCalories - stats.todayCalories : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold font-mono mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-muted-foreground">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-card-border">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Today's Calories
            </CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold" data-testid="text-today-calories">
              {stats?.todayCalories || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {todayProgress.toFixed(0)}% of target
            </p>
          </CardContent>
        </Card>

        <Card className="border-card-border">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Target Remaining
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold" data-testid="text-remaining-calories">
              {remainingCalories > 0 ? remainingCalories : 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Target: {stats?.targetCalories || 2000} cal
            </p>
          </CardContent>
        </Card>

        <Card className="border-card-border">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Week Average
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold" data-testid="text-week-average">
              {stats?.weekAverage || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              cal/day
            </p>
          </CardContent>
        </Card>

        <Card className="border-card-border">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Streak Days
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold" data-testid="text-streak-days">
              {stats?.streakDays || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              days in a row
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <Card className="border-card-border">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Start tracking your nutrition</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => setLocation("/analyzer")}
              data-testid="button-analyze-food"
            >
              <Flame className="mr-2 h-4 w-4" />
              Analyze Food with AI
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => setLocation("/logs")}
              data-testid="button-view-logs"
            >
              <Activity className="mr-2 h-4 w-4" />
              View Food Logs
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => setLocation("/meal-planner")}
              data-testid="button-meal-planner"
            >
              <Target className="mr-2 h-4 w-4" />
              Generate Meal Plan
            </Button>
          </CardContent>
        </Card>

        {/* Progress Circle or Recent Stats */}
        <Card className="border-card-border">
          <CardHeader>
            <CardTitle>Today's Progress</CardTitle>
            <CardDescription>Calorie consumption tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="hsl(var(--muted))"
                    strokeWidth="12"
                    fill="none"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="hsl(var(--primary))"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 88}`}
                    strokeDashoffset={`${2 * Math.PI * 88 * (1 - Math.min(todayProgress, 100) / 100)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold">
                    {todayProgress.toFixed(0)}%
                  </span>
                  <span className="text-sm text-muted-foreground">of target</span>
                </div>
              </div>
              <p className="mt-6 text-center text-muted-foreground">
                {remainingCalories > 0
                  ? `${remainingCalories} calories remaining today`
                  : "Target reached! Great job!"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 7-Day Trend */}
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle>7-Day Calorie Trend</CardTitle>
          <CardDescription>Your daily calorie intake over the last week</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.last7Days || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="date"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                  }}
                />
                <Bar
                  dataKey="calories"
                  fill="hsl(var(--primary))"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
