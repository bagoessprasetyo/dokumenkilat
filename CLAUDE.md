# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DokumenKilat is an Indonesian invoice management application built as an MVP to help freelancers and small businesses create professional invoices quickly. The target user is "Rina, the Freelance Designer" who needs to create professional invoices efficiently.

## Tech Stack & Architecture

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with shadcn/ui components (New York style)
- **Backend**: Supabase (planned - Auth, Database, Storage, Edge Functions)
- **UI Components**: shadcn/ui library with Lucide icons
- **Fonts**: Geist Sans and Geist Mono (locally hosted)
- **State Management**: React Context or Zustand (planned)

## Common Commands

```bash
# Development
npm run dev          # Start development server on localhost:3000
npm run build        # Build production application
npm start           # Start production server
npm run lint         # Run Next.js linting
```

## Key Files & Architecture

### Component Structure
- `components.json` - shadcn/ui configuration (New York style, CSS variables enabled)
- `lib/utils.ts` - Utility functions including `cn()` for class merging
- UI components will be in `@/components/ui/` (shadcn/ui convention)

### Styling System
- Uses Tailwind CSS with custom CSS variables defined in `app/globals.css`
- Dark mode support configured with class-based strategy
- Color system based on HSL variables for theme consistency
- Animation support via `tailwindcss-animate`

### Planned Features (from PRD)
1. Google Authentication via Supabase
2. User profiles with company details and logo upload
3. Invoice dashboard with CRUD operations
4. Client management (lite version)
5. PDF generation via Supabase Edge Functions with Puppeteer

### Database Schema (Planned)
- `profiles` - User company information
- `clients` - Client contact details  
- `invoices` - Invoice data with JSONB line items

## Path Aliases
- `@/*` maps to root directory
- `@/components` - React components
- `@/lib` - Utility functions
- `@/hooks` - Custom React hooks

## Development Notes

- Uses TypeScript with strict mode enabled
- App Router structure under `/app` directory
- Currently contains default Next.js boilerplate - main implementation pending
- Target market: Indonesian freelancers and small businesses
- Focus on speed and professional appearance over complex features