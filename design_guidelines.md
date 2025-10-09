# Customer Consultation Application - Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Typeform's conversational questionnaire experience and Figma's professional design presentation aesthetic. This creates a welcoming, guided journey that feels approachable while maintaining enterprise credibility.

## Core Design Principles
- **Conversational Flow**: Questions feel like a helpful dialogue, not a form
- **Progressive Disclosure**: Show only what's needed at each step
- **Professional Trust**: Clean, polished presentation builds confidence in the generated output
- **Visual Feedback**: Every action has clear, immediate response

---

## Color Palette

### Primary Colors
- **Indigo** `237 75% 68%` - Primary actions, progress indicators, active states
- **Emerald** `160 84% 39%` - Success states, completion indicators
- **Amber** `38 92% 50%` - Accent highlights, important callouts

### Neutral Colors
- **Light Grey** `220 13% 98%` - Page background, card backgrounds
- **Dark Grey** `220 63% 8%` - Primary text, headings
- **Medium Grey** `220 13% 46%` - Secondary text, labels

### Dark Mode
- Background: `220 18% 12%`
- Card surfaces: `220 15% 18%`
- Text primary: `220 13% 98%`
- Text secondary: `220 13% 68%`

---

## Typography

### Font Families
- **Headings**: Poppins (600, 700 weights) via Google Fonts
- **Body**: Inter (400, 500, 600 weights) via Google Fonts

### Type Scale
- **Hero/Page Title**: 48px (Poppins 700)
- **Section Headers**: 32px (Poppins 600)
- **Question Text**: 24px (Poppins 600)
- **Body/Answers**: 16px (Inter 400)
- **Labels/Meta**: 14px (Inter 500)
- **Small/Helper**: 12px (Inter 400)

---

## Layout System

### Spacing Primitives
Use Tailwind units: **2, 4, 6, 8, 12, 16, 24** for consistent rhythm
- Micro spacing (gaps, padding): p-2, gap-4
- Component spacing: p-6, p-8
- Section spacing: py-12, py-16, py-24

### Container Strategy
- **Main Container**: max-w-4xl mx-auto for questionnaire
- **Preview Container**: max-w-6xl mx-auto for report mockups
- **Narrow Content**: max-w-2xl for focused single-question views

### Grid Patterns
- **Question Cards**: Single column, centered focus
- **Report Preview**: 2-column layout (mockup + specifications) on desktop, stacked on mobile
- **Feature Comparison**: 3-column grid for report attribute cards

---

## Component Library

### Navigation & Progress
- **Top Progress Bar**: Full-width, indigo gradient fill showing completion percentage
- **Step Indicators**: Numbered circles (1, 2, 3...) connected by lines, current step highlighted in indigo
- **Breadcrumbs**: Text-based navigation showing "Basic Info > Report Details > Parameters > Review"

### Question Components
- **Question Card**: Large card with subtle shadow, white/dark surface, rounded-2xl corners
- **Question Text**: Prominent Poppins heading with conversational tone
- **Helper Text**: Below question in smaller Inter font, grey text
- **Input Fields**: Generous padding (p-4), border-2 with indigo focus ring
- **Multiple Choice**: Large clickable cards with icons, hover states with subtle lift
- **Radio/Checkbox**: Custom styled with indigo accents, generous touch targets

### Action Buttons
- **Primary CTA**: Indigo background, white text, px-8 py-4, rounded-xl, shadow-lg
- **Secondary**: Outline style with indigo border, indigo text
- **Back/Navigation**: Ghost style, grey text with hover state

### Report Preview Components
- **Mockup Canvas**: White card with subtle border, displaying wireframe/visual representation
- **Specification Panel**: Structured content with clear sections, monospace for technical details
- **Preview Cards**: Grid of cards showing report sections (headers, parameters, data tables, totals)
- **Export Actions**: Floating action menu with PDF/DOCX download options

### Feedback Elements
- **Success Toasts**: Emerald background, slide-in from top-right
- **Validation Messages**: Inline below inputs, red for errors, amber for warnings
- **Loading States**: Indigo spinner with pulse animation
- **Empty States**: Centered illustrations with helpful text in grey

---

## Interaction Patterns

### Question Flow
- **Entrance**: Questions fade in from bottom with slight upward motion
- **Exit**: Current question fades out, next slides in
- **Answer Selection**: Immediate visual feedback (checkmark, color change)
- **Branching**: Smooth transition when questions adapt based on answers

### Progressive Disclosure
- **Collapsed Sections**: "Tell us more about..." expandable panels
- **Conditional Fields**: Appear with slide-down animation when triggered
- **Advanced Options**: Hidden behind "Advanced settings" toggle

### Report Generation
- **Analysis Phase**: Step-by-step progress indicators showing AI analysis
- **Generation Animation**: Mockup builds up section by section
- **Preview Interaction**: Hover over mockup sections to highlight corresponding specifications

---

## Page Structure

### Welcome/Landing
- Hero section with application purpose and value proposition
- Large "Start New Consultation" CTA button
- Quick stats: "Average completion time: 5 min" with subtle icon

### Questionnaire Journey
**Phase 1: Foundation (Simple Questions)**
- Card 1: "Is this a new report or modification?" (Large toggle choice)
- Card 2: "Which workstation(s)?" (Multi-select checkboxes with icons)
- Card 3: "What's the primary purpose?" (Radio options)

**Phase 2: Report Details**
- Report title and format selection
- Layout preferences with visual examples
- Column arrangement with drag-and-drop preview

**Phase 3: Parameters & Data**
- Parameter definition cards
- Data source selection with autocomplete
- Filtering rules builder

**Phase 4: Review & Generate**
- Summary panel showing all selections
- Edit buttons for each section
- Generate button with loading animation

### Output/Results View
- Split layout: Left = Visual mockup, Right = Detailed specifications
- Export toolbar at top
- Share/collaborate options

---

## Images

### Hero Section
Large hero image depicting collaborative workspace or data visualization dashboard (1920x800px), positioned at top of welcome page with overlay text and CTA button with blurred background for button visibility.

### Question Illustrations
Small contextual icons/illustrations (200x200px) accompanying each question type - workstation icons, report format symbols, data relationship diagrams.

### Mockup Previews
Generated wireframe-style mockups showing report layout structure, rendered as SVG or high-quality PNG previews within the canvas area.

---

## Responsive Behavior
- Mobile: Single column, full-width cards, bottom-fixed navigation
- Tablet: Increased padding, 2-column for some grids
- Desktop: Optimal reading width (max-w-4xl), side-by-side layouts for comparisons