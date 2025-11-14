# Design Guidelines: AI-Powered Calorie Calculator

## Design Approach

**Reference-Based Approach** drawing from modern health and productivity applications:
- MyFitnessPal: Clean data presentation and food logging patterns
- Notion: Organized dashboard layouts and content hierarchy
- Linear: Modern typography and spatial balance
- Calm/Headspace: Wellness-focused, calming user experience

**Core Principle**: Create a motivating, data-rich environment that feels premium and intelligent, balancing analytical precision with emotional encouragement.

## Typography System

**Font Families** (via Google Fonts):
- Primary: Inter (400, 500, 600, 700) - UI elements, body text, data displays
- Accent: Space Grotesk (500, 700) - Headlines, hero sections, key metrics

**Type Scale**:
- Hero Headlines: text-5xl to text-6xl, font-bold
- Section Headers: text-3xl to text-4xl, font-semibold
- Card Titles: text-xl, font-semibold
- Body Text: text-base, font-normal
- Metric Numbers: text-4xl to text-5xl, font-bold (calorie displays)
- Labels/Captions: text-sm, font-medium

## Layout & Spacing System

**Tailwind Spacing Primitives**: Use 4, 6, 8, 12, 16, 24 units
- Component padding: p-6 to p-8
- Section spacing: py-12 to py-16
- Card gaps: gap-6
- Element margins: mb-4, mb-6, mb-8

**Container Strategy**:
- Dashboard sections: max-w-7xl mx-auto
- Content cards: max-w-4xl
- Forms: max-w-md

## Core Components

### Authentication Pages (Login/Register)
- Split-screen layout: Left side (60%) with hero imagery showing healthy lifestyle/food photography, right side (40%) with form
- Centered form container with glass-morphism card effect
- Single-column form with generous spacing (space-y-6)
- Large, rounded input fields with clear focus states
- Prominent CTA button (full width, rounded-xl, py-4)
- Social proof element above form: "Join 50,000+ users tracking their nutrition"

### User Dashboard
**Layout Structure**:
- Top: Welcome header with user name and current date
- Stats Row: 3-4 metric cards displaying (1) Today's Calories, (2) Target Remaining, (3) Week Average, (4) Streak Days
- Main Grid: 2-column on desktop (grid-cols-1 lg:grid-cols-2)
  - Left: Daily calorie ring chart (circular progress), quick food add button
  - Right: Recent food logs list (scrollable, max-h-96)
- Bottom: 7-day trend chart (full width)

**Metric Cards**:
- Large number display (text-4xl font-bold) prominently centered
- Label below in muted text (text-sm)
- Icon in top-right corner
- Subtle border, rounded-2xl, p-6

### AI Calorie Analyzer
**Input Section**:
- Tabbed interface: "Text Input" | "Image Upload" | "Recipe Paste"
- Large textarea or upload zone with dashed border
- Prominent "Analyze with AI" button below input
- Example prompts shown as clickable chips

**Results Display**:
- Hero result card with food name as headline
- Primary metric (Calories) displayed prominently (text-5xl)
- Macros grid: 3 columns showing Protein | Carbs | Fats with values and percentages
- Health rating indicator (visual bar or score)
- "Add to Log" action button

### Meal Planner
**Configuration Panel**:
- Vertical form layout with segmented controls for preferences
- Diet Type: Toggle buttons (Vegetarian | Non-Vegetarian | Vegan)
- Goal selector: Radio cards with icons
- Budget slider with visual feedback
- "Generate Meal Plan" CTA

**Generated Plan Display**:
- Timeline view with 3 main sections: Breakfast | Lunch | Dinner
- Each meal card includes: dish name, calorie count, macro summary, prep time
- Expandable sections showing ingredients list and cooking steps
- Shopping list sidebar or collapsible panel

### Food Logs & History
**List View**:
- Grouped by date (Today, Yesterday, This Week)
- Each entry: Food name (bold) | Calories (prominent right-aligned) | Macros (small pills) | Edit/Delete icons
- Empty state: Illustration with "No logs yet" and add button

**Weekly Insights Panel**:
- Bar chart comparing daily intake vs target
- Summary statistics in card format
- Trends indicator (up/down arrows with percentage)

### Admin Dashboard
**Metrics Overview**:
- 4-column stats grid: Total Users | Active Today | Total Logs | AI Requests
- Users table with search and filters
- Activity timeline showing recent system events

### Profile Settings
**Form Sections**:
- Personal Info card: Name, email (2-column grid)
- Health Metrics card: Age, Height, Weight, Activity Level (grid layout)
- Preferences card: Diet type, allergies, cuisine preferences
- Each section clearly separated with borders and spacing (space-y-8)

## Navigation

**Top Navigation Bar**:
- Logo left, navigation links center, user menu right
- Sticky positioning (sticky top-0)
- Height: h-16
- Links: subtle hover states with underline animation

**Sidebar (Dashboard)**:
- Fixed left sidebar on desktop (w-64)
- Collapsible on mobile
- Icon + text navigation items
- Active state: subtle background highlight

## Data Visualization

**Charts** (using Recharts):
- Ring/Donut chart for daily calorie progress (large, centered)
- Bar chart for weekly comparison
- Line chart for weight tracking (if applicable)
- Consistent axis labels, grid lines, and tooltips

## Images

**Hero Images**:
- Login/Register page: Full-height hero showing vibrant, healthy food photography (vegetables, fruits, balanced meals) with subtle overlay
- Dashboard welcome section: Horizontal banner with motivational lifestyle imagery

**Content Images**:
- AI results: Placeholder for recognized food images
- Meal plan cards: Food photography for each suggested dish
- Empty states: Custom illustrations showing friendly, encouraging visuals

## Form Elements

**Input Fields**:
- Rounded corners (rounded-lg)
- Generous padding (px-4 py-3)
- Clear labels above inputs (text-sm font-medium mb-2)
- Focus rings with appropriate contrast

**Buttons**:
- Primary CTA: Large (px-8 py-4), rounded-xl, font-semibold
- Secondary: Outlined variant with subtle background on hover
- Icon buttons: Square (w-10 h-10), rounded-lg
- Blurred backgrounds when placed over images

## Responsive Behavior

**Breakpoints**:
- Mobile: Single column, stacked cards
- Tablet (md:): 2-column grids where appropriate
- Desktop (lg:): Full multi-column layouts, sidebar navigation

**Mobile Optimizations**:
- Bottom navigation bar replacing sidebar
- Condensed metric cards (2-column grid)
- Simplified charts with touch-friendly interactions

## Animations

**Minimal, Purposeful Motion**:
- Page transitions: Subtle fade-in (0.3s)
- Metric updates: Number count-up animation
- Card hover: Slight lift (translateY(-2px))
- Loading states: Skeleton screens, not spinners

## Accessibility

- Consistent form input styling across all pages
- Clear focus indicators on all interactive elements
- ARIA labels for icon-only buttons
- Sufficient color contrast for all text (handled separately)
- Keyboard navigation support for all interfaces