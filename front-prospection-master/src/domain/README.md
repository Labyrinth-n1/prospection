# Domain Layer

This layer contains the core business entities, types, and validation schemas.

## Structure

- **entities/**: TypeScript interfaces for domain models (User, Client, Visit, etc.)
- **types/**: Shared types, enums, and type definitions
- **validation/**: Zod schemas for form and data validation

## Rules

- No dependencies on other layers
- Pure TypeScript interfaces and types
- Framework-agnostic
- Business logic only
