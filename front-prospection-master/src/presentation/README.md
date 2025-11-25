# Presentation Layer

This layer contains UI components, pages, and React-specific logic.

## Structure

- **components/**: Application-specific React components (forms, widgets, etc.)
- **pages/**: Page components for routing
- **hooks/**: Custom React hooks for data fetching and state management
- **layouts/**: Layout components (currently using Metronic Layout 27)

## Rules

- Can depend on all other layers
- Contains React-specific code
- Handles user interactions and UI rendering
- Uses React Query hooks for data fetching

## Note

Shared UI components (shadcn/ui) remain in `src/components/ui/` for reusability.
Application-specific components should be placed in `src/presentation/components/`.
