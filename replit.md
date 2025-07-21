# GIF Gallery Application

## Overview

This is a full-stack web application built for managing and sharing GIF files. The application provides a gallery interface where users can browse, search, filter, preview, and download GIF files. It's built with a React frontend, Express.js backend, and uses PostgreSQL with Drizzle ORM for data persistence.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for lightweight client-side routing
- **Theme System**: next-themes for dark/light mode support

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for RESTful API
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **File Upload**: Multer for handling multipart form data
- **File Storage**: Local filesystem with static file serving
- **Archive Creation**: Archiver for bulk download functionality

### Database Design
The application uses PostgreSQL with two main tables:
- **gifs**: Stores GIF metadata including filename, original name, file size, dimensions, category, and tags
- **users**: Basic user authentication schema with username and password

## Key Components

### Data Storage
- **Primary Database**: PostgreSQL for structured data (GIF metadata, users)
- **File Storage**: Local filesystem in `uploads/` and `attached_assets/` directories
- **Fallback Strategy**: Memory storage implementation for development/testing

### Authentication System
- Basic user schema with username/password fields
- Session-based authentication setup (connect-pg-simple for session storage)

### File Management
- GIF file validation (MIME type checking)
- File size limits (50MB max)
- Metadata extraction (dimensions, file size)
- Organized storage with unique filename generation

### Search and Filtering
- Text-based search across GIF metadata
- Category-based filtering (characters, reactions, abstract, nature, uncategorized)
- Tag-based organization system

## Data Flow

1. **File Upload Flow**: Users upload GIF files → Multer processes multipart data → Files stored in filesystem → Metadata saved to database
2. **Gallery Display**: Frontend queries API → Database returns GIF metadata → UI renders gallery grid with lazy loading
3. **Search/Filter**: User input triggers API calls with query parameters → Backend filters database results → Frontend updates display
4. **Preview System**: Click on GIF → Modal opens with full-size preview → Additional metadata displayed
5. **Download Process**: Single file downloads serve files directly → Bulk downloads create ZIP archives on-demand

## External Dependencies

### Frontend Dependencies
- **UI Components**: Extensive Radix UI component library for accessible primitives
- **Data Fetching**: TanStack Query for caching and synchronization
- **Styling**: Tailwind CSS with class-variance-authority for component variants
- **Utilities**: date-fns for date formatting, clsx for conditional classes

### Backend Dependencies
- **Database**: @neondatabase/serverless for PostgreSQL connectivity
- **File Processing**: multer for uploads, archiver for ZIP creation
- **Validation**: drizzle-zod for runtime schema validation
- **Development**: tsx for TypeScript execution, esbuild for production builds

## Deployment Strategy

### Development Environment
- Vite dev server with HMR for frontend
- tsx for TypeScript execution in development
- PostgreSQL module configured in Replit environment
- Port 5000 for backend API, proxied through Vite

### Production Build
- **Frontend**: Vite builds to `dist/public` with asset optimization
- **Backend**: esbuild bundles server code to `dist/index.js`
- **Database**: Drizzle migrations for schema management
- **Static Files**: Express serves built frontend and uploaded files
- **Deployment Target**: Autoscale configuration for cloud deployment

### File Structure
```
client/          # React frontend
server/          # Express backend
shared/          # Common TypeScript types and schemas
uploads/         # User-uploaded GIF files
attached_assets/ # Pre-seeded GIF files
migrations/      # Database migration files
```

## Changelog
- July 21, 2025: Added batch operations functionality for IPFS scraping
  - Created new batch operations page (/batch) extending scraper functionality
  - Added range search to find multiple Appreciators (1-6666) with progress tracking
  - Implemented group downloads organizing scraped files into batches of 10
  - Added bulk download API endpoint (/api/scraper/download-bulk) for ZIP file creation
  - Removed favorite and share buttons from preview modal, fixed duplicate close buttons
  - Added navigation menu with Gallery, Scraper, and Batch Downloads tabs
- June 25, 2025: Implemented three-way image toggle system for scraped IPFS content
  - Added scraper functionality to extract GIF, large PNG, and small logo PNG from IPFS pages
  - Created separate API endpoints: /api/scraped/gifs/, /api/scraped/pngs/, /api/scraped/logos/
  - Updated frontend components to handle scraped vs gallery images with correct API paths
  - Successfully scraped multiple tokens (404, 3333, 4444, 5555, 6666) with all three image types
- June 24, 2025: Initial setup

## User Preferences
- Preferred communication style: Simple, everyday language
- Search page should be the default landing page (not gallery)
- "Scraper" button renamed to "Find my Ch. 1 Appreciator in Motion"