# MedPrep Library - PYQ Portal

## Overview

A web application for students to browse and download Previous Year Question Papers (PYQs) for medical courses like MBBS, BDS, BMLT, Radiology, D.Pharm, and BSc Nursing. The system features a public student-facing portal for browsing/downloading papers and a protected admin dashboard for content management.

Students can filter papers by university, branch, semester, and year without requiring login. Administrators have secure access to manage universities, branches, semesters, and upload PDF question papers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled via Vite
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack React Query for server state and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ES modules)
- **API Design**: RESTful endpoints under `/api/` prefix
- **Session Management**: express-session with MemoryStore (development) or connect-pg-simple (production)
- **File Uploads**: Multer for handling PDF and image uploads, stored in local `uploads/` directory
- **Authentication**: Session-based with scrypt password hashing

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` - defines tables for admins, universities, branches, semesters, and PYQs
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization

### Key Data Models
- **Universities**: Top-level container with name and optional logo
- **Branches**: Belongs to a university (e.g., MBBS, BDS)
- **Semesters**: Belongs to a branch, identified by semester number
- **PYQs**: Question papers linked to branch + semester, with year, subject name, and file path

### Authentication Flow
- Admin-only authentication via username/password
- Session cookies with `credentials: "include"` on client requests
- Protected routes redirect to login when unauthenticated

### API Structure
- Typed API contracts defined in `shared/routes.ts` using Zod schemas
- Endpoints: `/api/auth/*`, `/api/universities/*`, `/api/branches/*`, `/api/semesters/*`, `/api/pyqs/*`, `/api/admin/stats`

## External Dependencies

### Database
- PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- Drizzle ORM for query building and schema management

### File Storage
- Local filesystem (`uploads/` directory) for PDF and logo files
- Multer middleware for multipart form handling

### Core Libraries
- `express` - HTTP server framework
- `express-session` - Session management
- `drizzle-orm` / `drizzle-zod` - Database ORM and validation
- `@tanstack/react-query` - Data fetching and caching
- `zod` - Runtime type validation
- `multer` - File upload handling

### UI Dependencies
- shadcn/ui components (Radix UI primitives)
- Tailwind CSS
- Lucide React icons
- date-fns for date formatting