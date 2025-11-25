# LeadPath Clean Architecture

This project follows Clean Architecture principles with clear separation of concerns across four main layers.

## Layer Structure

```
src/
├── domain/              # Business entities and rules (innermost layer)
│   ├── entities/        # Domain model interfaces
│   ├── types/           # Shared types and enums
│   └── validation/      # Zod validation schemas
│
├── application/         # Use cases and business logic
│   ├── use-cases/       # Application-specific workflows
│   └── services/        # Application services
│
├── infrastructure/      # External concerns and implementations
│   ├── api/             # API client and HTTP communication
│   ├── auth/            # Authentication and authorization
│   ├── storage/         # Local/session storage utilities
│   └── config/          # Environment configuration
│
└── presentation/        # UI and React-specific code (outermost layer)
    ├── components/      # Application-specific components
    ├── pages/           # Page components
    ├── hooks/           # Custom React hooks
    └── layouts/         # Layout components

## Additional Directories

- **components/**: Shared UI components (shadcn/ui library)
- **hooks/**: Utility React hooks
- **routing/**: Route configuration
- **config/**: Application configuration
- **lib/**: Utility functions
- **styles/**: Global styles and CSS
```

## Dependency Rules

1. **Domain Layer**: No dependencies on other layers
2. **Application Layer**: Can depend on Domain
3. **Infrastructure Layer**: Can depend on Domain and Application
4. **Presentation Layer**: Can depend on all other layers

## Data Flow

```
User Interaction → Presentation → Application → Infrastructure → External API
                        ↓              ↓              ↓
                    UI Update ← Business Logic ← Data Processing
```

## Key Principles

- **Separation of Concerns**: Each layer has a specific responsibility
- **Dependency Inversion**: Inner layers don't depend on outer layers
- **Testability**: Business logic is isolated and testable
- **Maintainability**: Changes in one layer don't affect others
- **Type Safety**: Strict TypeScript throughout

## Authentication

Authentication logic is located in `src/infrastructure/auth/`:
- `AuthContext.tsx`: React context for auth state
- `LoginPage.tsx`: Login page component
- `PrivateRoute.tsx`: Protected route wrapper
- `index.ts`: Exports for easy importing

Import auth utilities using:
```typescript
import { AuthProvider, useAuth } from '@/infrastructure/auth'
```

## Next Steps

As you implement features:
1. Define domain entities in `domain/entities/`
2. Create validation schemas in `domain/validation/`
3. Implement API services in `infrastructure/api/`
4. Create React Query hooks in `presentation/hooks/`
5. Build UI components in `presentation/components/`
6. Create pages in `presentation/pages/`
