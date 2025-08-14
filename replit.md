# AI-Powered Executive Personal Assistant

## Overview

This is an AI-powered executive personal assistant application designed to streamline email management and calendar scheduling for busy executives. The application combines intelligent email categorization, automated response drafting, meeting extraction, and smart calendar integration to reduce the administrative burden on high-level professionals.

The system features a mobile-first React frontend with a Node.js/Express backend, utilizing AI services for content processing and automation. It's built as a full-stack TypeScript application with modern tooling and a focus on user experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui for consistent, accessible design
- **Styling**: Tailwind CSS with custom design tokens and mobile-first responsive design
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express framework for RESTful API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Storage**: In-memory storage implementation with interface for future database migration
- **API Design**: RESTful endpoints with structured JSON responses and error handling

### Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe database operations
- **Database**: PostgreSQL (configured but using Neon serverless for cloud deployment)
- **Schema**: Comprehensive data models for users, emails, calendar events, templates, and AI actions
- **Migration Strategy**: Drizzle migrations with schema-first approach

### Authentication and Authorization
- **Current State**: Simplified demo authentication using hardcoded user lookup
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Future Enhancement**: Ready for integration with proper authentication providers

### External Service Integrations
- **AI Provider**: OpenAI GPT-4o integration for intelligent content processing
- **Email Processing**: AI-powered email categorization, priority scoring, and draft generation
- **Meeting Extraction**: Automated detection and extraction of meeting information from emails
- **Calendar Integration**: Smart calendar event creation from email content

### Mobile-First Design
- **Responsive Layout**: Mobile-optimized interface with progressive enhancement
- **Navigation**: Bottom navigation pattern optimized for mobile usage
- **Performance**: Optimized bundle size and lazy loading for mobile networks
- **PWA Ready**: Service worker configuration for offline capabilities

### Development and Deployment
- **Development Server**: Vite dev server with hot module replacement
- **Production Build**: Optimized builds with code splitting and asset optimization
- **Environment**: Replit-optimized with development banners and debugging tools
- **Type Safety**: Comprehensive TypeScript configuration across frontend and backend

## External Dependencies

### Core AI Services
- **OpenAI API**: GPT-4o model for email drafting, categorization, and meeting extraction
- **API Configuration**: Environment-based API key management with fallback options

### Database and Storage
- **Neon Database**: Serverless PostgreSQL for production data storage
- **Drizzle ORM**: Type-safe database operations and schema management
- **PostgreSQL**: Primary database for user data, emails, and calendar events

### UI and Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Shadcn/ui**: Pre-built component library built on Radix UI
- **Lucide React**: Consistent icon library for interface elements

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type checking and enhanced development experience
- **TanStack Query**: Data fetching and caching library
- **ESBuild**: Fast JavaScript bundler for production builds

### Session and State Management
- **Connect-pg-simple**: PostgreSQL session store for Express sessions
- **React Hook Form**: Form handling with validation
- **Wouter**: Lightweight routing solution for React