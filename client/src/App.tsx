import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Analyzer from "@/pages/analyzer";
import MealPlanner from "@/pages/meal-planner";
import FoodLogs from "@/pages/food-logs";
import Profile from "@/pages/profile";
import Admin from "@/pages/admin";
import NotFound from "@/pages/not-found";

function PrivateLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [location] = useLocation();

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto p-8">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function Router() {
  const { isAuthenticated } = useAuth();

  return (
    <Switch>
      {/* Redirect root to dashboard or login */}
      <Route path="/">
        {() => <Redirect to={isAuthenticated ? "/dashboard" : "/login"} />}
      </Route>

      {/* Public routes */}
      <Route path="/login">
        {() => (
          <PublicLayout>
            <Login />
          </PublicLayout>
        )}
      </Route>
      <Route path="/register">
        {() => (
          <PublicLayout>
            <Register />
          </PublicLayout>
        )}
      </Route>

      {/* Private routes */}
      <Route path="/dashboard">
        {() => (
          <PrivateLayout>
            <Dashboard />
          </PrivateLayout>
        )}
      </Route>
      <Route path="/analyzer">
        {() => (
          <PrivateLayout>
            <Analyzer />
          </PrivateLayout>
        )}
      </Route>
      <Route path="/meal-planner">
        {() => (
          <PrivateLayout>
            <MealPlanner />
          </PrivateLayout>
        )}
      </Route>
      <Route path="/logs">
        {() => (
          <PrivateLayout>
            <FoodLogs />
          </PrivateLayout>
        )}
      </Route>
      <Route path="/profile">
        {() => (
          <PrivateLayout>
            <Profile />
          </PrivateLayout>
        )}
      </Route>
      <Route path="/admin">
        {() => (
          <PrivateLayout>
            <Admin />
          </PrivateLayout>
        )}
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
