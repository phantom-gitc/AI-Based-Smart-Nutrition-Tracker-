import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { body, validationResult } from "express-validator";
import { generateToken, authenticateToken, requireAdmin, type AuthRequest } from "./middleware/auth";
import { analyzeFoodWithAI, generateMealPlanWithAI } from "./services/gemini";
import { startOfDay, subDays } from "date-fns";
import * as storage from "./storage/index";

function validateRequest(req: express.Request, res: express.Response): boolean {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return false;
  }
  return true;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth Routes
  app.post(
    "/api/auth/register",
    [
      body("email").isEmail().normalizeEmail(),
      body("password").isLength({ min: 6 }),
      body("name").trim().notEmpty(),
    ],
    async (req: express.Request, res: express.Response) => {
      if (!validateRequest(req, res)) return;

      try {
        const { email, password, name } = req.body;

        const existingUser = await storage.findUserByEmail(email);
        if (existingUser) {
          return res.status(400).json({ error: "Email already registered" });
        }

        const user = await storage.createUser({
          email,
          password,
          name,
          role: "user",
        });

        const token = generateToken(String(user._id));
        // User already sanitized by storage layer
        res.status(201).json({ user, token });
      } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ error: "Registration failed" });
      }
    }
  );

  app.post(
    "/api/auth/login",
    [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
    async (req: express.Request, res: express.Response) => {
      if (!validateRequest(req, res)) return;

      try {
        const { email, password } = req.body;

        const user = await storage.findUserByEmail(email);
        if (!user) {
          return res.status(401).json({ error: "Invalid credentials" });
        }

        const isValidPassword = await storage.comparePassword(user, password);
        if (!isValidPassword) {
          return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = generateToken(String(user._id));
        // User already sanitized by storage layer
        res.json({ user, token });
      } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Login failed" });
      }
    }
  );

  // AI Routes
  app.post(
    "/api/ai/analyze",
    authenticateToken,
    [body("foodName").trim().notEmpty()],
    async (req: AuthRequest, res: express.Response) => {
      if (!validateRequest(req, res)) return;

      try {
        const { foodName } = req.body;
        const analysis = await analyzeFoodWithAI(foodName);
        res.json(analysis);
      } catch (error) {
        console.error("AI analysis error:", error);
        res.status(500).json({ error: "Failed to analyze food" });
      }
    }
  );

  app.post(
    "/api/ai/meal-plan",
    authenticateToken,
    [
      body("dietType").isIn(["vegetarian", "non_vegetarian", "vegan"]),
      body("weightGoal").isIn(["lose", "maintain", "gain"]),
      body("dailyCalorieTarget").isInt({ min: 1000, max: 5000 }),
    ],
    async (req: AuthRequest, res: express.Response) => {
      if (!validateRequest(req, res)) return;

      try {
        const mealPlan = await generateMealPlanWithAI(req.body);

        // Save meal plan to database
        await storage.createMealPlan({
          userId: req.userId,
          preferences: req.body,
          plan: mealPlan,
        });

        res.json(mealPlan);
      } catch (error) {
        console.error("Meal plan error:", error);
        res.status(500).json({ error: "Failed to generate meal plan" });
      }
    }
  );

  // Food Logs Routes
  app.get("/api/logs", authenticateToken, async (req: AuthRequest, res: express.Response) => {
    try {
      const logs = await storage.findFoodLogsByUser(req.userId!, 100);
      res.json(logs);
    } catch (error) {
      console.error("Get logs error:", error);
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  app.post(
    "/api/logs",
    authenticateToken,
    [
      body("foodName").trim().notEmpty(),
      body("calories").isFloat({ min: 0 }),
    ],
    async (req: AuthRequest, res: express.Response) => {
      if (!validateRequest(req, res)) return;

      try {
        const log = await storage.createFoodLog({
          userId: req.userId,
          ...req.body,
          date: req.body.date ? new Date(req.body.date) : new Date(),
        });

        res.status(201).json(log);
      } catch (error) {
        console.error("Create log error:", error);
        res.status(500).json({ error: "Failed to create log" });
      }
    }
  );

  app.delete("/api/logs/:id", authenticateToken, async (req: AuthRequest, res: express.Response) => {
    try {
      const log = await storage.deleteFoodLog(req.params.id, req.userId!);

      if (!log) {
        return res.status(404).json({ error: "Log not found" });
      }

      res.json({ message: "Log deleted successfully" });
    } catch (error) {
      console.error("Delete log error:", error);
      res.status(500).json({ error: "Failed to delete log" });
    }
  });

  // Profile Routes
  app.get("/api/profile", authenticateToken, async (req: AuthRequest, res: express.Response) => {
    try {
      const user = await storage.findUserById(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // User already sanitized by storage layer
      res.json(user);
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.put("/api/profile", authenticateToken, async (req: AuthRequest, res: express.Response) => {
    try {
      const updates = req.body;
      delete updates.email; // Don't allow email changes
      delete updates.password; // Don't allow direct password changes through this endpoint
      delete updates.role; // Don't allow role changes
      delete updates._id; // Don't allow ID changes

      const user = await storage.updateUser(req.userId!, updates);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // User already sanitized by storage layer
      res.json({ user });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Dashboard Stats Route
  app.get("/api/dashboard/stats", authenticateToken, async (req: AuthRequest, res: express.Response) => {
    try {
      const today = startOfDay(new Date());
      const sevenDaysAgo = subDays(today, 7);

      // Get today's logs
      const todayLogs = await storage.findFoodLogsByUserAndDate(req.userId!, today);
      const todayCalories = todayLogs.reduce((sum, log) => sum + log.calories, 0);

      // Get last 7 days logs
      const weekLogs = await storage.findFoodLogsByUserAndDate(req.userId!, sevenDaysAgo);

      // Calculate week average
      const weekCalories = weekLogs.reduce((sum, log) => sum + log.calories, 0);
      const weekAverage = weekLogs.length > 0 ? Math.round(weekCalories / 7) : 0;

      // Get user's target
      const user = await storage.findUserById(req.userId!);
      const targetCalories = user?.dailyCalorieTarget || 2000;

      // Group logs by date for chart
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = subDays(today, i);
        const dateStr = date.toISOString().split("T")[0];
        const dayLogs = weekLogs.filter((log) => {
          const logDate = new Date(log.date).toISOString().split("T")[0];
          return logDate === dateStr;
        });
        const dayCalories = dayLogs.reduce((sum, log) => sum + log.calories, 0);
        last7Days.push({
          date: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
          calories: dayCalories,
        });
      }

      // Calculate streak (simplified)
      const streakDays = 0; // Could implement more sophisticated streak logic

      res.json({
        todayCalories,
        targetCalories,
        weekAverage,
        streakDays,
        last7Days,
      });
    } catch (error) {
      console.error("Dashboard stats error:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Admin Routes
  app.get(
    "/api/admin/stats",
    authenticateToken,
    requireAdmin,
    async (req: AuthRequest, res: express.Response) => {
      try {
        const totalUsers = await storage.countUsers();
        const totalLogs = await storage.countFoodLogs();
        const totalMealPlans = await storage.countMealPlans();

        // Active today (users with logs today)
        const today = startOfDay(new Date());
        const activeUserIds = await storage.getActiveUserIds(today);

        res.json({
          totalUsers,
          activeToday: activeUserIds.length,
          totalLogs,
          aiRequests: totalMealPlans + totalLogs, // Approximation
        });
      } catch (error) {
        console.error("Admin stats error:", error);
        res.status(500).json({ error: "Failed to fetch admin stats" });
      }
    }
  );

  app.get(
    "/api/admin/users",
    authenticateToken,
    requireAdmin,
    async (req: AuthRequest, res: express.Response) => {
      try {
        const users = await storage.getAllUsers();
        // Passwords already removed in storage layer
        res.json(users);
      } catch (error) {
        console.error("Admin users error:", error);
        res.status(500).json({ error: "Failed to fetch users" });
      }
    }
  );

  const httpServer = createServer(app);
  return httpServer;
}
