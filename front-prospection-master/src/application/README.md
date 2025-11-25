# Application Layer

This layer contains use cases and application-specific business logic.

## Structure

- **use-cases/**: Application-specific business logic and orchestration
- **services/**: Application services that coordinate between layers

## Rules

- Can depend on domain layer
- No dependencies on infrastructure or presentation layers
- Contains business workflows and use cases
