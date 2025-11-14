import { useQuery, useMutation } from "@tanstack/react-query";
import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { FoodLog } from "@shared/schema";
import { Trash2, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { format, isToday, isYesterday, startOfDay } from "date-fns";

function groupLogsByDate(logs: FoodLog[]) {
  const groups: { [key: string]: FoodLog[] } = {};
  
  logs.forEach((log) => {
    const date = startOfDay(new Date(log.date)).toISOString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(log);
  });

  return Object.entries(groups).sort(
    ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
  );
}

function formatDateGroup(dateString: string) {
  const date = new Date(dateString);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEEE, MMMM d, yyyy");
}

function FoodLogsContent() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: logs, isLoading } = useQuery<FoodLog[]>({
    queryKey: ["/api/logs"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (logId: string) => {
      return await apiRequest("DELETE", `/api/logs/${logId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Log deleted",
        description: "Food log has been removed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  const groupedLogs = logs ? groupLogsByDate(logs) : [];
  const hasLogs = logs && logs.length > 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold font-mono mb-2">Food Logs</h1>
          <p className="text-muted-foreground">
            Track and manage your daily food intake
          </p>
        </div>
        <Button onClick={() => setLocation("/analyzer")} data-testid="button-add-food">
          <Plus className="mr-2 h-4 w-4" />
          Add Food
        </Button>
      </div>

      {!hasLogs ? (
        <Card className="border-card-border">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-muted mx-auto flex items-center justify-center">
                <Plus className="h-10 w-10 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">No logs yet</h3>
                <p className="text-muted-foreground max-w-sm">
                  Start tracking your nutrition by analyzing food with AI
                </p>
              </div>
              <Button onClick={() => setLocation("/analyzer")}>
                Analyze Your First Food
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {groupedLogs.map(([dateString, dateLogs]) => {
            const totalCalories = dateLogs.reduce(
              (sum, log) => sum + log.calories,
              0
            );

            return (
              <div key={dateString}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-semibold">
                    {formatDateGroup(dateString)}
                  </h2>
                  <Badge variant="outline" className="text-base px-3 py-1">
                    {totalCalories} cal
                  </Badge>
                </div>

                <div className="space-y-3">
                  {dateLogs.map((log) => (
                    <Card
                      key={log._id}
                      className="border-card-border hover-elevate"
                      data-testid={`card-log-${log._id}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <h3 className="font-semibold text-lg">
                              {log.foodName}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {log.protein !== undefined && (
                                <Badge variant="outline">
                                  Protein: {log.protein}g
                                </Badge>
                              )}
                              {log.carbs !== undefined && (
                                <Badge variant="outline">
                                  Carbs: {log.carbs}g
                                </Badge>
                              )}
                              {log.fats !== undefined && (
                                <Badge variant="outline">
                                  Fats: {log.fats}g
                                </Badge>
                              )}
                            </div>
                            {log.servingSize && (
                              <p className="text-sm text-muted-foreground">
                                {log.servingSize}
                              </p>
                            )}
                          </div>
                          <div className="flex items-start gap-4">
                            <div className="text-right">
                              <div className="text-2xl font-bold text-primary">
                                {log.calories}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                calories
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteMutation.mutate(log._id)}
                              disabled={deleteMutation.isPending}
                              data-testid={`button-delete-${log._id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function FoodLogs() {
  return (
    <ProtectedRoute>
      <FoodLogsContent />
    </ProtectedRoute>
  );
}
