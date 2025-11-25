# Infrastructure Layer

This layer contains external concerns and implementations.

## Structure

- **api/**: API client, endpoints, and HTTP communication
- **auth/**: Authentication logic and token management
- **storage/**: Local storage, session storage utilities
- **config/**: Environment configuration

## Rules

- Can depend on domain and application layers
- Implements interfaces defined in domain layer
- Contains framework-specific code
- Handles external services (API, storage, etc.)
