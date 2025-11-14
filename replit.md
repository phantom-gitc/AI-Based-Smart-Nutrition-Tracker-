# CalorieAI - AI-Powered Nutrition Tracking Application

## Overview

CalorieAI is a full-stack web application that helps users track their nutrition and plan meals using AI-powered analysis. The application uses Google's Gemini AI to analyze food items, calculate nutritional information, and generate personalized meal plans. Users can log their daily food intake, monitor calorie consumption, and receive AI-generated recommendations based on their dietary preferences and health goals.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React with TypeScript** - Component-based UI framework for building the client application
- **Vite** - Modern build tool providing fast development server and optimized production builds
- **Wouter** - Lightweight client-side routing library for navigation between pages

**UI Component System**
- **Shadcn/UI** - Pre-built, accessible component library built on Radix UI primitives
- **Tailwind CSS** - Utility-first CSS framework for styling with custom design tokens
- **Class Variance Authority (CVA)** - Type-safe variant API for component styling
- **Radix UI** - Unstyled, accessible component primitives (dialogs, dropdowns, forms, etc.)

**State Management & Data Fetching**
- **TanStack Query (React Query)** - Server state management with caching, background updates, and optimistic updates
- **React Hook Form** - Form state management with validation
- **Zod** - Schema validation library for type-safe data validation
- **Custom Auth Context** - React Context API for managing authentication state (user, token, login/logout)

**Design System**
- Custom theme system with light/dark mode support via CSS variables
- Typography: Inter (primary), Space Grotesk (accent) via Google Fonts
- Responsive layouts using Tailwind's breakpoint system
- Component elevation system using custom shadow utilities

### Backend Architecture

**Server Framework**
- **Express.js** - Web application framework for handling HTTP requests and routing
- **Node.js (ESM)** - JavaScript runtime with ES modules enabled

**Authentication & Security**
- **JWT (jsonwebtoken)** - Token-based authentication for stateless sessions
- **bcryptjs** - Password hashing for secure credential storage
- **Helmet** - Security headers middleware
- **CORS** - Cross-origin resource sharing configuration
- **express-rate-limit** - API rate limiting to prevent abuse

**API Design**
- RESTful endpoints organized by resource (auth, profile, logs, meal plans, admin)
- Request validation using express-validator and Zod schemas
- Middleware-based authentication (`authenticateToken`, `requireAdmin`)
- Role-based access control (user vs admin permissions)

**Dual Storage Strategy**

The application implements a fallback storage pattern that adapts to available infrastructure:

- **Primary: MongoDB (via Mongoose ODM)**
  - User accounts with profile data (age, height, weight, dietary preferences)
  - Food logs with nutritional information and timestamps
  - Meal plans with user preferences and AI-generated content
  - Indexed collections for efficient querying by user and date

- **Fallback: In-Memory Storage**
  - Automatic fallback when MongoDB connection fails or MONGODB_URI is not configured
  - Implements same interface as MongoDB storage for seamless switching
  - Data does not persist between server restarts
  - Suitable for development and testing environments

The storage layer abstracts database operations through a unified interface (`storage/index.ts`), allowing the application to function regardless of MongoDB availability.

**Project Structure**
- `/server` - Backend code (routes, middleware, services, models)
- `/client` - Frontend code (React components, pages, hooks)
- `/shared` - Shared TypeScript schemas and types used by both frontend and backend

### AI Integration

**Google Gemini AI Service**
- **Model**: gemini-2.5-flash for fast, cost-effective AI responses
- **Food Analysis**: Analyzes food descriptions to extract nutritional data (calories, protein, carbs, fats, serving sizes, health ratings)
- **Meal Planning**: Generates personalized meal plans based on user preferences (diet type, calorie targets, cuisine preferences)
- **Structured Output**: Uses JSON schema validation to ensure consistent response format

**AI Service Architecture**
- Centralized service layer (`server/services/gemini.ts`) for all AI interactions
- Error handling with graceful fallbacks
- Type-safe request/response using shared Zod schemas
- API key configuration via environment variables

### Data Models

**User Model**
- Authentication fields (email, password hash)
- Profile data (name, age, height, weight)
- Dietary preferences (activity level, diet type, weight goal)
- Daily calorie target
- Role-based access (user/admin)

**FoodLog Model**
- User reference
- Food details (name, nutritional information)
- Timestamp tracking
- Indexed for efficient date-range queries

**MealPlan Model**
- User reference
- Preferences snapshot
- AI-generated plan content
- Creation timestamp

### Authentication Flow

1. User registers with email/password (hashed with bcrypt)
2. Server generates JWT token containing user ID
3. Token stored in localStorage on client
4. Token sent in Authorization header for authenticated requests
5. Middleware validates token and attaches user to request object
6. Protected routes check authentication status via Auth Context

### Page Architecture

**Public Pages**
- Login - Email/password authentication
- Register - New user account creation

**Protected Pages** (require authentication)
- Dashboard - Overview of calorie tracking, daily stats, weekly trends with charts
- AI Analyzer - Input food items for AI-powered nutritional analysis
- Meal Planner - Generate AI meal plans based on preferences
- Food Logs - View and manage historical food entries
- Profile - Update user information and dietary preferences

**Admin Pages** (require admin role)
- Admin Dashboard - System statistics and user management

## External Dependencies

### Third-Party Services

**Google Gemini AI**
- Purpose: AI-powered food analysis and meal plan generation
- Integration: REST API via `@google/genai` SDK
- Configuration: Requires `GEMINI_API_KEY` environment variable
- Models used: gemini-2.5-flash

**MongoDB Atlas** (Optional)
- Purpose: Primary persistent data storage
- Integration: Mongoose ODM with connection pooling
- Configuration: Requires `MONGODB_URI` environment variable
- Fallback: In-memory storage when unavailable

### UI Component Libraries

**Radix UI Primitives**
- Comprehensive set of unstyled, accessible components
- Includes: Dialog, Dropdown, Popover, Tooltip, Tabs, Select, Checkbox, Radio, Progress, Slider, Switch, and more
- Provides keyboard navigation and ARIA attributes

**Recharts**
- Declarative charting library for data visualization
- Used for dashboard analytics (line charts, bar charts)
- Responsive container support

**Additional UI Utilities**
- `cmdk` - Command menu component
- `vaul` - Drawer component
- `embla-carousel-react` - Carousel component
- `react-day-picker` - Date picker component
- `input-otp` - OTP input component

### Development Tools

**Replit Integrations**
- `@replit/vite-plugin-runtime-error-modal` - Runtime error overlay
- `@replit/vite-plugin-cartographer` - Development tooling
- `@replit/vite-plugin-dev-banner` - Development banner

**Build & Development**
- `tsx` - TypeScript execution for development server
- `esbuild` - Fast JavaScript bundler for production builds
- `vite` - Frontend build tool and dev server
- `drizzle-kit` - Database migration tool (configured for PostgreSQL, though currently using MongoDB)

### Utility Libraries

- `date-fns` - Modern date utility library for formatting and manipulation
- `clsx` + `tailwind-merge` - Conditional className utilities
- `nanoid` - Unique ID generation
- `zod` - Schema validation
- `lucide-react` - Icon library