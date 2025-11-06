# Report Consultation Assistant

## Overview

This is an AI-powered customer consultation application that guides users through an interactive questionnaire to generate comprehensive report specifications. The application features two main flows:

1. **New Report Creation**: A conversational, Typeform-inspired interface for creating new reports from scratch
2. **Modify Existing Report**: A 9-step guided consultation for modifying existing reports in the system

The system helps users define:
- Report workstation availability and access points
- Output formats and layouts
- Data sources and parameters
- Visual design and structure
- Complete technical specifications
- Change requests with comparison tables (Current → Change → New)

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**November 6, 2025:**
- Updated home page to display both flow options directly: "Create New Report" and "Modify Existing Report" as side-by-side cards
- "Create New Report" is always available (no bundle required)
- "Modify Existing Report" requires bundle upload - displays disabled state with clear messaging when no bundle is uploaded
- Simplified tab names in "Other report parameters": Context, Parameters, Edge Cases, Acceptance
- Added "No changes planned" checkbox to step 3 for quick skip option
- Removed "Formula" column from "Add new fields" comparison table
- Added minimum height to field change tabs to prevent file upload field from jumping when switching tabs
- Added "Home" button to header for easy navigation back to the start screen
- Renamed step circles to shorter labels: Choose, Describe, Detail, Contact, Conclude
- Added drag-and-drop JSON upload zone on home screen for Customer Report Bundle with schema validation
- Created BundleContext with sessionStorage persistence to share uploaded bundle data across pages
- Modified "Choose" step dropdown to show reports from uploaded bundle (bundle.reports[].report_name)
- Removed "Upload current version" file upload from Choose step
- Bundle data persists across page navigation within the same session
- Implemented FieldModificationSelector component integrated into the "Modify fields" tab within "Define field changes" section for selecting and modifying existing report fields and input parameters with collapsible card UI and progressive disclosure
- Implemented FieldRemovalSelector component in the "Remove fields" tab with checkbox selection, red highlighting for items marked for removal, and selection counter for clear visual feedback
- Moved "Briefly describe the change" section to the top of step 2 (Describe) and made the label slightly smaller (text-xs) and textarea height reduced to 80px
- Moved "Upload desired output example" section from step 2 (Describe) to step 3 (Detail)
- Replaced ComparisonTable with FieldAdditionBuilder in "Add new fields" tab for simpler field/filter addition with name and description only
- Updated report dropdown in "Choose" step to display full report name without truncation using multi-line layout
- Implemented dynamic bundle field loading for Detail step (Context, Parameters, Edge Cases, Acceptance tabs):
  - Created BundleFieldSelector component that reads field options and current values from uploaded bundle data
  - Auto-detects single-select vs multi-select based on bundle schema (array values = multi-select)
  - All Detail tab questions now use bundle-field type with bundleFieldPath configuration
  - Form state automatically pre-populates with bundle's current values when report is selected
  - Report switching correctly clears old values and loads new values to prevent stale validation state
  - Defensive null handling prevents crashes when bundle fields are missing or undefined
  - Explicit multiSelect flags in config for output_format and delivery_channel ensure correct behavior with empty arrays
- Implemented mutual exclusion between field modification and removal:
  - FieldChangeTabs now extracts modified/removed field IDs and passes them as excluded lists to both selectors
  - FieldModificationSelector disables fields/inputs marked for removal with visual feedback (greyed out, warning message)
  - FieldRemovalSelector disables fields/inputs marked for modification with visual feedback (greyed out, warning message)
  - Prevents users from accidentally marking a field for both modification and removal
  - Clear amber warning messages indicate why a field is disabled
  - State synchronization ensures toggling off in one tab immediately re-enables in the other tab
- Updated Detail step configuration:
  - Removed "No changes planned" checkbox
  - Added "New layout needed" checkbox
  - "Upload desired output example" now shows conditionally only when "New layout needed" is checked
  - Enhanced showIf logic to support both "equals" and "notEquals" conditions for better conditional rendering
- Removed frequency field from Parameters tab (not present in bundle data)
- Implemented Conclude step with comprehensive change request summary:
  - Created ChangeRequestSummary component that displays all collected information in organized cards
  - Shows report information, change description, field changes (modified/removed/added), parameters, layout changes, contact info
  - Field changes displayed with color-coded icons (blue for modified, red for removed, green for added)
  - Download button generates ZIP bundle with DOCX, Markdown, uploaded files, and JSON config
  - Updated backend to properly format fieldChanges structure in generated documents
  - DOCX and Markdown now include sections for: Field Changes, Report Parameters, Edge Cases, Layout Changes, Acceptance Criteria
  - All parameter fields properly formatted (outputFormat, deliveryChannel, dataDepth, generationTime)
  - Back button available to review/edit answers before final download

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type safety and component-based UI
- Vite as the build tool and development server for fast HMR
- Wouter for lightweight client-side routing (Home, Consultation, NotFound pages)
- Path aliases configured for clean imports (@/, @shared/, @assets/)

**UI Component System**
- Radix UI primitives for accessible, unstyled components
- shadcn/ui design system following "new-york" style
- Tailwind CSS for utility-first styling with custom design tokens
- Design inspired by Typeform (conversational flow) and Figma (professional presentation)
- Framer Motion for smooth animations and transitions

**State Management**
- TanStack Query (React Query) for server state and API communication
- Local React state for form and UI interactions
- Custom hooks for shared logic (use-mobile, use-toast)

**Design System**
- Color palette: Indigo (primary), Emerald (success), Amber (accent)
- Typography: Poppins for headings, Inter for body text
- Dark mode support with CSS custom properties
- Responsive design with mobile-first approach

### Backend Architecture

**Server Framework**
- Express.js server with TypeScript
- RESTful API endpoints (prefixed with /api)
- Custom middleware for request logging and error handling
- Development mode integrates with Vite middleware for HMR

**Data Storage**
- Initial implementation uses in-memory storage (MemStorage class)
- Storage interface (IStorage) designed for easy migration to database
- Drizzle ORM configured for PostgreSQL (schema defined, ready for implementation)
- Session management support with connect-pg-simple

**API Structure**
- Routes registered through centralized registerRoutes function
- Storage abstraction layer for CRUD operations
- Error handling with proper HTTP status codes
- JSON request/response format

### Data Models

**User Schema**
- id: UUID primary key
- username: unique text field
- password: text field (for authentication)

**Consultation Schema** (defined in shared/schema.ts)
- Session tracking with unique IDs
- Report type (new/existing)
- Workstation selections (array of station IDs)
- Report metadata (title, purpose, formats)
- Data source and parameter definitions
- Layout elements (headers, tables, charts, footers)
- Timestamp tracking

**Report Element Schema**
- Structured layout components with types
- Field definitions with data types and formulas
- Position-based ordering
- Support for various element types (header, table, chart, footer, text)

**Table Structure Schema** (for advanced tables)
- TableCell: row, col, rowspan, colspan, content, type (header/data/total), bgColor (optional)
- TableStructure: rows, cols, cells array
- Supports complex merged cells with automatic boundary management
- Cell positioning with rowspan/colspan for merged areas
- Type-based styling (header cells are bold)

### Key Features

**Multi-Step Consultation Flows**

*New Report Creation (6 steps):*
- Progressive disclosure with AI-powered gap analysis
- Animated transitions between questions
- Visual progress tracking
- AI-powered Q&A for comprehensive specification

*Modify Existing Report (5 steps):*
- Flexible navigation: users can click any step circle to jump directly to that step
- No validation required for navigation - users can skip steps and return later
- Configuration-driven questionnaire via modifyReportConfig.json
- Step 3 "Other report parameters" features:
  - "No changes planned" checkbox for quick skip option
  - 4 tabs with simplified names: Context, Parameters, Edge Cases, Acceptance
- File upload support for current/desired report versions
- ZIP bundle generation with DOCX, Markdown, uploaded files, and config JSON
- Delivery channels: DBO, PSWA, Portal, Tmon
- Responsive 2-column grid layout for all selection cards (category, purpose, etc.)

**Interactive Components**
- ChoiceButton: Selection cards with icons and descriptions
- WorkstationSelector: Multi-select checkbox grid
- LayoutEditor: Drag-and-drop report structure builder
- ElementEditor: Modal-based component configuration with tabbed interface
- AdvancedTableBuilder: Excel-like visual table editor with merge/unmerge, styling, and inline editing
- AIQuestionAnswer: AI-powered Q&A interface for gap analysis
- ReportMockup: Visual preview of report structure with complex table rendering
- SpecificationPanel: Organized display of collected requirements

**Advanced Table Builder**
- Visual grid editor with 5x5 default initialization
- Cell selection via mouse (click/drag)
- Merge/unmerge cells with content preservation
- Background color picker (6 preset colors)
- Cell type selector (header/data/total)
- Row/column add/remove operations with span adjustments
- Inline content editing for each cell
- Automatic boundary management for merged cells
- Visual indicators for merged areas (rowspan×colspan display)

**AI Integration**
- OpenAI GPT-5 for intelligent report analysis
- Automated gap detection in report specifications
- Context-aware question generation (2-5 targeted questions)
- English language interface for questions and analysis
- API endpoint: POST /api/ai/analyze-report

**Document Generation**

*New Report Specifications:*
- DOCX specification download with comprehensive structure
- Includes report details, workstations, data sources, layout elements, and AI Q&A
- Advanced table export with dual format:
  - Textual structure description (rowspan/colspan/colors/types)
  - Visual Word table with preserved merged cells and background colors
- API endpoint: POST /api/generate-specification

*Modify Report Change Requests:*
- ZIP bundle generation with naming: {4 random}_ChangeRequest_{Date}.zip
- Bundle contents: DOCX document, Markdown summary, uploaded files, configuration JSON
- File upload via multer (10MB limit, Excel/CSV/PDF only)
- Temporary storage in server/uploads/ with automatic cleanup
- API endpoints: POST /api/upload-file, POST /api/generate-change-request-bundle

**Responsive Design**
- Mobile-optimized layouts
- Touch-friendly interactions
- Adaptive component sizing
- Viewport-aware rendering

## External Dependencies

### UI & Styling
- **Radix UI Components**: Accessible component primitives (Dialog, Dropdown, Select, Toast, etc.)
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Animation library for smooth transitions
- **Embla Carousel**: Carousel/slider functionality
- **Lucide React**: Icon library
- **class-variance-authority**: Type-safe component variants
- **cmdk**: Command menu component

### Data & Forms
- **React Hook Form**: Form state management
- **Zod**: Schema validation
- **Drizzle Zod**: Database schema to Zod schema conversion
- **@hookform/resolvers**: Validation resolver for React Hook Form

### Database & ORM
- **Drizzle ORM**: TypeScript ORM for SQL databases
- **@neondatabase/serverless**: Neon serverless PostgreSQL driver
- **connect-pg-simple**: PostgreSQL session store for Express

### API & State
- **TanStack Query**: Server state management and caching
- **date-fns**: Date manipulation utilities
- **OpenAI**: GPT-5 model for AI-powered report analysis and question generation
- **docx**: DOCX document generation for specification downloads
- **multer**: File upload middleware for Express
- **archiver**: ZIP archive generation for bundling outputs

### Development Tools
- **Vite**: Build tool and dev server
- **TypeScript**: Type safety
- **ESBuild**: Fast bundler for production
- **tsx**: TypeScript execution for development
- **@replit/vite-plugin-***: Replit-specific development tools (runtime errors, cartographer, dev banner)

### Fonts
- **Google Fonts**: Poppins (headings), Inter (body text)