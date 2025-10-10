# Report Consultation Assistant

## Overview

This is an AI-powered customer consultation application that guides users through an interactive questionnaire to generate comprehensive report specifications. The application features a conversational, Typeform-inspired interface that progressively collects information about report requirements and outputs detailed technical specifications for development teams.

The system helps users define:
- Report workstation availability and access points
- Output formats and layouts
- Data sources and parameters
- Visual design and structure
- Complete technical specifications

## User Preferences

Preferred communication style: Simple, everyday language.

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

**Multi-Step Consultation Flow**
- Progressive disclosure with 6 main steps
- Animated transitions between questions
- Visual progress tracking
- Step validation before progression
- AI-powered analysis and Q&A for comprehensive specification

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
- DOCX specification download with comprehensive structure
- Includes report details, workstations, data sources, layout elements, and AI Q&A
- Advanced table export with dual format:
  - Textual structure description (rowspan/colspan/colors/types)
  - Visual Word table with preserved merged cells and background colors
- Uses 'docx' library for professional document generation
- API endpoint: POST /api/generate-specification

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

### Development Tools
- **Vite**: Build tool and dev server
- **TypeScript**: Type safety
- **ESBuild**: Fast bundler for production
- **tsx**: TypeScript execution for development
- **@replit/vite-plugin-***: Replit-specific development tools (runtime errors, cartographer, dev banner)

### Fonts
- **Google Fonts**: Poppins (headings), Inter (body text)