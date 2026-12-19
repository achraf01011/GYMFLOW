# GYMFLOW Frontend

Professional Gym Management SaaS - Frontend Application

## 📋 Project Overview

GYMFLOW is a modern gym management SaaS platform with a professional, premium design system. This frontend is built with React, TypeScript, Vite, and Tailwind CSS, following feature-based architecture and API-first principles.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ and npm 10+

### Installation

```bash
# Install dependencies
npm install

# Start development server (Vite)
npm run dev

# Start Mock API server (Prism)
npm run mock

# Run lint checks
npm run lint

# Build for production
npm run build
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `dev` | Start Vite dev server at http://localhost:5173 |
| `mock` | Start Prism mock API server at http://localhost:8080 |
| `lint` | Run ESLint type checks |
| `build` | Build for production |

## 🏗️ Architecture

### Feature-Based Structure
```
src/
├── features/         # Feature modules (auth, dashboard, members, etc.)
├── services/         # API services (never call Axios directly from components)
│   ├── axiosInstance.ts  # Centralized Axios config
│   ├── api.ts            # Legacy axios wrapper
│   ├── auth/authService.ts
│   ├── dashboard/dashboardService.ts
│   └── members/memberService.ts
├── hooks/            # Custom React hooks
├── contexts/         # React contexts
├── types/            # TypeScript interfaces and types
├── components/       # Reusable UI components
│   ├── ui/           # Basic UI elements (buttons, inputs, etc.)
│   ├── layout/       # Page layout components
│   └── shared/       # Shared components
├── hooks/            # Custom React hooks
├── utils/            # Utility functions
```

### API-First Design
- **Centralized Axios**: All API calls go through `src/services/axiosInstance.ts`
- **Environment-based**: Configure via `VITE_API_BASE_URL` env variable
- **Configured base URL**: `http://localhost:8080/api/v1`
- **Production**: Point to Spring Boot API by changing the env variable

## 🔧 Configuration

### Environment Variables
Create `.env` file:
```
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_DATA_MODE=mock
```

`VITE_DATA_MODE` selects the data implementation (`mock` or `api`). Restart Vite after changing it. Mock mode uses in-memory feature repositories and does not require Prism. API mode sends requests through the shared Axios instance to `VITE_API_BASE_URL`.

In local development with Mock mode, the app uses an in-memory ADMIN preview identity. It is not persisted and is not authentication. API mode keeps role routes unconfigured until the backend authentication contract is integrated.

### Mock API
The OpenAPI mock server runs on port 8080, matching the OpenAPI server URL and the configured API base URL:
- Start: `npm run mock`
- Stop: `Ctrl+C`
- Swagger UI: http://localhost:8080 (when available)

### API Contract
The OpenAPI 3.0 specification is in `openapi.yaml`. Define endpoints and request/response structures there.

## 📦 Dependencies

### Core Runtime
- `react` / `react-dom` - UI library
- `react-router-dom` - Client-side routing
- `axios` - HTTP client for API calls
- `lucide-react` - Icon set
- `framer-motion` - Animation library
- `sonner` - Toast notifications
- `date-fns` - Date manipulation
- `recharts` - Data visualization

### Development & Quality
- `vite` - Build tool and dev server
- `eslint` - Code linting
- `prettier` - Code formatting
- `@tanstack/react-query` - Server state management
- `zod` - Schema validation

## 🎨 Design System

### Color Palette
- **Primary**: `#E63946` (Red accent)
- **Dark Surface**: `#1A1A1A`
- **Black**: `#111111`
- **White**: `#FFFFFF`
- **Secondary Text**: `#A1A1AA`
- **Borders**: `#2A2A2A`

### Typography & Spacing
- Consistent 4px/8px vertical rhythm
- Professional font stacking (system fonts, Inter, Segoe UI)
- Responsive breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)

## 🔄 Switching Between Mock and Real API

### Development (Mock)
- Set `VITE_DATA_MODE=mock`.
- Member data is held in memory for the current app session.
- Start Prism only if testing the OpenAPI mock via Axios; Prism and Spring Boot use the same port `8080`, so run one server at a time.

### Production (Real Spring Boot)
- Set `VITE_DATA_MODE=api` and configure `VITE_API_BASE_URL` for the backend.
- The member API service currently follows the existing OpenAPI proposal. Confirm DTOs and behavior with the backend team before integration.

## 📡 API Endpoints Reference

### AUTH
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/auth/me` | Get current authenticated user |
| POST | `/auth/login` | Login (stub in mock) |
| POST | `/auth/logout` | Logout (stub in mock) |

### DASHBOARD
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/stats` | Dashboard statistics |
| GET | `/dashboard/revenue` | Revenue data |

### MEMBERS
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/members` | List all members |
| GET | `/members/{id}` | Get member by ID |
| POST | `/members` | Create member |
| PUT | `/members/{id}` | Update member |
| DELETE | `/members/{id}` | Delete member |

### OTHER FEATURES
- **COACHES**: `/coaches`, `/coaches/{id}`
- **SUBSCRIPTIONS**: `/subscriptions`, `/subscriptions/{id}`
- **PAYMENTS**: `/payments`, `/payments`
- **CLASSES**: `/classes`, `/classes/{id}`
- **RESERVATIONS**: `/reservations`, `/reservations/{id}`

## 🛠️ Development Guidelines

1. **Never call Axios directly in components** - Always use feature services
2. **Use feature-based imports** - `import { memberService } from '@/services/members'`
3. **Type all responses** - Use TypeScript interfaces from `src/types/api.ts`
4. **Handle loading/error states** - Services return promises, components manage state
5. **Keep components reusable** - UI components in `src/components/ui/`
6. **Follow the palette** - Use the defined color system consistently
7. **Responsive first** - Design for mobile, tablet, desktop

## 📂 File Organization

Review the complete structure in the frontend directory. Key directories:

- `src/services/` - API abstraction layer
- `src/features/` - Feature modules with their own services, hooks, and components
- `src/components/ui/` - Reusable UI building blocks
- `src/hooks/` - Custom React hooks for business logic
- `src/contexts/` - React contexts for shared state

## 🚨 Known Issues & TODOs

- TypeScript strict mode may have some deprecation warnings (baseUrl) - planned fix in v2
- Mock API uses fictional development data - replace with real Spring Boot contracts
- Some edge cases in error handling - iterate based on real API feedback
- Complete feature implementation will follow API contract completion

---

**GYMFLOW SaaS** - Professional Gym Management System

Generated with Claude Code
