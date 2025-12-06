# Report Consultation Assistant

## Overview

This AI-powered customer consultation application guides users through an interactive questionnaire to generate comprehensive report specifications. It supports two primary workflows: creating new reports from scratch and modifying existing ones through a guided consultation. The system assists users in defining workstation access, output formats, data sources, visual design, technical specifications, and managing change requests with clear comparisons. The project aims to streamline the report generation and modification process, offering a user-friendly and intelligent solution for businesses.

## User Preferences

Preferred communication style: Simple, everyday language.

### UI Typography Standards
All accordion sections use unified font styling:
- **Accordion headers**: `text-sm font-semibold` with `w-4 h-4` icons
- **Section titles**: `text-sm font-medium text-gray-700`
- **Field labels**: `text-sm font-medium text-gray-600`
- **Radio/Checkbox labels**: `text-sm font-normal`
- **Helper text**: `text-xs text-gray-500`
- **Counters/badges**: `text-xs font-normal text-gray-400`

## System Architecture

### Frontend Architecture

The frontend is built with React 18 and TypeScript, utilizing Vite for fast development and Wouter for routing. It employs Radix UI primitives and shadcn/ui for an accessible and professional design, styled with Tailwind CSS and animated with Framer Motion. State management combines TanStack Query for server state and local React state for UI interactions. The design is responsive, mobile-first, and inspired by Typeform and Figma, featuring an Indigo, Emerald, and Amber color palette with Poppins and Inter fonts.

### Backend Architecture

The backend uses Express.js with TypeScript, providing RESTful API endpoints. It features custom middleware for logging and error handling. Data is initially stored in-memory using a `MemStorage` class, with an `IStorage` interface designed for future migration to PostgreSQL, supported by Drizzle ORM. Session management is handled with `connect-pg-simple`.

### Data Models

Core data models include:
- **User Schema**: For authentication and user identification.
- **Consultation Schema**: Tracks session data, report type, workstation selections, report metadata, data definitions, layout elements, and timestamps.
- **Report Element Schema**: Defines structured layout components with types, field definitions, and ordering.
- **Table Structure Schema**: Supports complex advanced tables with merged cells, types, and styling.
- **Bundle Schema**: Validates uploaded JSON bundles including workplaces definition and cross-validates that all report delivery_channel values AND options correspond to workplaces.options (case-insensitive). Both the selected values and available options must be valid workplaces.

### Key Features

**Multi-Step Consultation Flows**
- **Create New Report**: A 4-step guided consultation (`/consultation/create`) with Step 1 featuring a tabbed interface:
  - **Name and Appearance**: Report name, description, language selection (English/Other radio buttons with conditional "Specify language" field), optional logo upload (.png, .jpg, .jpeg, .svg, 10MB max), basic appearance notes textarea
  - **Page Template**: Orientation (Portrait/Landscape), repeat header row, show page number, footer text, timestamp in footer
  - **Layout**: Layout description and Excel template upload (.xlsx, 10MB max)
  - **Delivery Channels**: Multi-select from bundle's workplaces.options
  - Includes step navigation protection with highestCompletedStep tracking and visual progress indicators (green for current step, blue for completed steps). Steps 2-4 are placeholder containers ready for future content (Additional Details, Contact Information, Review & Conclude).
- **Modify Existing Report**: A flexible, configuration-driven guided consultation (`/consultation/modify`) with configurable questions, dynamic navigation, and support for file uploads. It includes a "No changes planned" quick-skip option and dynamically loads bundle fields from uploaded data for various parameters.

**Interactive Components**
The application features interactive components such as `ChoiceButton` for selections, `WorkstationSelector` for multi-select, `LayoutEditor` and `ElementEditor` for report structure, and an `AdvancedTableBuilder` for visual table editing with merge/unmerge and styling capabilities. `AIQuestionAnswer` facilitates AI-powered gap analysis, and `ReportMockup` provides a visual preview.

**Data Coverage & Edge Cases Section**
The "Data Coverage & Edge Cases" accordion section allows configuration of:
- **Data Search Depth**: Segmented toggle with three options (One Day / Days in Active Schema / All Available Data)
- **Edge Case Scenarios**: List of scenarios with title, impact, and mitigation fields
- **Quick-Add Templates**: Pre-defined scenarios for common edge cases (long period requests, no data found, row limits exceeded, timeout scenarios)
The preview displays data depth and edge case count as colored badges, and the Technical Description HTML export includes Section 7 with data coverage details.

**Data Processing Section**
The "Data Processing" accordion section in the Create New Report flow allows configuration of:
- **Report Totals**: Toggle totals row with Switch component, placement options (Bottom/Per page/Both) shown inline
- **Groupings**: Define fields/formulas for data grouping with optional group headers (displayed with → hierarchy in preview)
- **Group Totals**: Configure per-group aggregations (Sum, Average, Min, Max, Count) for specific columns
- **Sorting Rules**: Define sort order with field names and direction (ASC/DESC)
The preview displays grouping, totals, and sorting indicators as colored badges, and the Technical Description HTML export includes Section 6 with tables for all data processing configurations.

**Report Footer Section**
Modern side-by-side card layout with Switch toggles for:
- **Page Number**: Toggle with format (Page N of M / Page N) and alignment buttons (Left/Center/Right icons)
- **Timestamp**: Toggle with live preview of timestamp format
Cards highlight when enabled with teal gradient backgrounds and shadow effects.

**Advanced Table Builder**
An Excel-like visual grid editor with cell selection, merge/unmerge functionality, background color picking, cell type selection (header/data/total), and inline content editing. It includes row/column add/remove operations and automatic boundary management for merged cells.

**JSON Output Format**
JSON is a special output format for API-only delivery:
- **Exclusive Selection**: When JSON is selected, PDF/Excel/CSV are disabled and vice versa
- **API-Only Delivery**: Selecting JSON automatically locks the delivery channel to "API" and disables other options
- **Schema Builder** (`JsonSchemaBuilder.tsx`): Visual editor for defining JSON response structure with:
  - Field types: string, number, boolean, date, object, array
  - Nested objects with unlimited depth
  - Arrays of objects with child field definitions
  - Optional column mapping to source data columns
  - Live JSON preview with sample data generation
- **Required Field Indicators**: JSON Request params can be marked as required/optional with Req/Opt toggle buttons
- **Bidirectional Sync**: Required status and field names sync between Report Filters and JSON Request params with automatic snake_case ↔ Title Case conversion
- **State Enforcement**: useEffect hook ensures JSON exclusivity is maintained even when importing/restoring state
- **Adaptive HTML Export**: When JSON format is selected, the Technical Description HTML export:
  - Shows "JSON API Mode" note instead of visual formatting sections
  - Hides Typography, Page Margins, Page Options sections (not applicable to JSON)
  - Hides Report Header, Filters, Columns, Signatures, Footer sections
  - Shows "JSON API Structure" section (section 3) with Request Parameters table (with required indicators), Response Fields table, and JSON previews for both request and response
  - Adjusts section numbering dynamically for JSON vs PDF/Excel formats

**Impact and NFRs Section**
The "Impact and NFRs" accordion section (under Analysis & Requirements divider) allows analysts to define:
- **Impact Zones**: Grid-based cards with type (Module/System/User Group/Process/Integration), name, and description
- **Non-Functional Requirements**: Grid-based cards with category (Performance/Security/Reliability/Usability/Scalability/Maintainability), requirement description, and metric/target
Both subsections support drag-and-drop reordering. The Technical Description HTML export includes Section 8 (Impact Analysis) with tables for impact zones and NFRs.

**Acceptance Criteria Section**
The "Acceptance Criteria" accordion section allows analysts to specify:
- **Test Scenarios**: Grid-based cards with type (Positive/Negative/Edge Case), scenario description, and expected result
- **Success Criteria**: Grid-based cards with criterion text and verification method
- **Out of Scope**: Card-based list of items explicitly excluded from the specification (numbered, with drag-and-drop reordering)
- **Assumptions**: Card-based list of assumptions made during specification (numbered, with drag-and-drop reordering)
All list-based subsections support drag-and-drop reordering. The Technical Description HTML export includes Section 9 (Acceptance Criteria) with tables for test scenarios, success criteria, out of scope items, and assumptions.

**Validation System**
Comprehensive validation for report configuration with:
- **Validation Module** (`validateConsultation.ts`): Rules for all sections including Report Definition (title 3-100 chars, category, language), Columns (unique headers, descriptions), Filters (unique names, required fields), Edge Case Scenarios (required title, recommended impact/mitigation), Groupings (field existence, duplicates), Sorting Rules (field existence, direction), Group Totals (column references, aggregation types), Number Formatting (separator conflicts), Signatures (unique labels), Impact Zones (required name, recommended description), NFRs (required requirement, recommended metric), Test Scenarios (required scenario, recommended expected result), and Acceptance Criteria (required criterion, recommended verification method)
- **Validate Button**: Located under preview, triggers on-demand validation
- **Results Panel**: Collapsible panel showing errors/warnings grouped by section
- **Section Indicators**: Red/amber dots on accordion triggers showing issues per section
- **Toast Notifications**: Success/error feedback with issue counts

**AI Integration**
Utilizes OpenAI GPT-5 for intelligent report analysis, automated gap detection, and context-aware question generation.

**Document Generation**
- **New Report Specifications**: Generates comprehensive DOCX documents including report details, workstations, data sources, layout, and AI Q&A, with advanced table export.
- **Modify Report Change Requests**: Generates ZIP bundles containing DOCX, Markdown summaries, uploaded files, and configuration JSON, with detailed change request summaries. Supports file uploads with `multer` and uses `archiver` for ZIP creation.
- **Jasper Reports JRXML Template**: Generates Jasper Reports template files (.jrxml) from form data:
  - Page settings: size (A4, A3, Letter, Legal, Tabloid), orientation, margins
  - Parameters from report filters with required/optional flags
  - Fields from column definitions with proper naming
  - Title band with optional logo (embedded as base64), report name, description
  - Column header band with styled headers and borders
  - Detail band with text fields bound to data fields
  - Grouping support with group headers when enabled
  - Sorting rules with field references
  - Variables for group totals (Sum, Average, Min, Max, Count)
  - Summary band for report totals
  - Page footer with page numbers (Page N of M / Page N formats) and timestamps
  - Dynamic column width calculation based on page size and column count
  - XML-safe escaping for all user content

**Responsive Design**
The application is designed to be mobile-optimized with touch-friendly interactions and adaptive component sizing.

## External Dependencies

### UI & Styling
- **Radix UI Components**: For accessible UI primitives.
- **Tailwind CSS**: Utility-first CSS framework.
- **Framer Motion**: For animations.
- **Embla Carousel**: For carousels/sliders.
- **Lucide React**: Icon library.
- **class-variance-authority**: For type-safe component variants.
- **cmdk**: Command menu component.

### Data & Forms
- **React Hook Form**: For form state management.
- **Zod**: For schema validation.
- **Drizzle Zod**: For database schema to Zod schema conversion.
- **@hookform/resolvers**: Validation resolver for React Hook Form.

### Database & ORM
- **Drizzle ORM**: TypeScript ORM.
- **@neondatabase/serverless**: Neon serverless PostgreSQL driver.
- **connect-pg-simple**: PostgreSQL session store.

### API & State
- **TanStack Query**: Server state management.
- **date-fns**: Date utilities.
- **OpenAI**: GPT-5 for AI features.
- **docx**: DOCX document generation.
- **multer**: File upload middleware.
- **archiver**: ZIP archive generation.

### Development Tools
- **Vite**: Build tool and dev server.
- **TypeScript**: Type safety.
- **ESBuild**: Fast bundler.
- **tsx**: TypeScript execution.
- **@replit/vite-plugin-***: Replit-specific development tools.

### Fonts
- **Google Fonts**: Poppins and Inter.