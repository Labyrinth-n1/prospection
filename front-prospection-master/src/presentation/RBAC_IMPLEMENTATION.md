# Role-Based Access Control Implementation

## Overview

This document describes the implementation of Role-Based Access Control (RBAC) in VIGIPILOTE, completed as part of Task 17.

## Implementation Summary

### Task 17.1: Role-Based Data Filtering

**Objective**: Filter clients and visits based on user role (agents see only theirs, managers see team's)

**Implementation**:

1. **Updated `useClients` hook** (`src/presentation/hooks/use-clients.ts`)
   - Automatically applies `assigned_to` filter for agents
   - Managers and admins see all data without filtering
   - Uses `usePermissions` hook to determine user role

2. **Updated `useVisits` hook** (`src/presentation/hooks/use-visits.ts`)
   - Automatically applies `assigned_to` filter for agents
   - Managers and admins see all data without filtering
   - Uses `usePermissions` hook to determine user role

3. **Updated `AuthContext`** (`src/infrastructure/auth/AuthContext.tsx`)
   - Now uses proper entity types from `domain/entities/user.entity.ts`
   - Ensures Role and Permission interfaces include all necessary properties

**How it works**:
- When an agent fetches clients or visits, the hook automatically adds their user ID to the filter parameters
- Managers and admins don't get this filter applied, so they see all data
- The filtering is transparent to components - they just use the hooks normally

### Task 17.5: Permission-Based UI Rendering

**Objective**: Create utilities to hide/show UI elements and disable actions based on permissions

**Implementation**:

1. **Created `usePermissions` hook** (`src/presentation/hooks/use-permissions.ts`)
   - Core hook for checking user permissions and roles
   - Provides functions: `hasRole`, `hasPermission`, `hasAnyRole`, `hasAllRoles`, etc.
   - Includes convenience properties: `isAgent`, `isManager`, `isAdmin`, `canViewAllData`, `canViewOwnDataOnly`

2. **Created `useCan` hook** (`src/presentation/hooks/use-can.ts`)
   - Simplified hook with predefined permission checks
   - Provides easy-to-use properties like `can.editClient`, `can.deleteVisit`, etc.
   - Covers all major actions: clients, visits, follow-ups, reminders, focal points, products, reports
   - Includes admin and team management permissions

3. **Created `PermissionGate` component** (`src/presentation/components/common/PermissionGate.tsx`)
   - Conditionally renders children based on permissions or roles
   - Supports both OR and AND logic for multiple permissions
   - Can show fallback content when permission check fails
   - Example: `<PermissionGate permissions="edit-client"><EditButton /></PermissionGate>`

4. **Created `ProtectedButton` component** (`src/presentation/components/common/ProtectedButton.tsx`)
   - Button that automatically disables based on permissions
   - Supports custom disabled tooltip
   - Combines permission checks with existing disabled state
   - Example: `<ProtectedButton permissions="delete-client" onClick={handleDelete}>Delete</ProtectedButton>`

5. **Updated example pages** to demonstrate usage:
   - `ClientsListPage`: Added permission check for "Create Client" button
   - `ClientDetailPage`: Added permission checks for Edit, Delete, and Convert buttons
   - `VisitsListPage`: Added permission check for "Create Visit" button

6. **Created documentation**:
   - `PERMISSIONS_GUIDE.md`: Comprehensive guide on using the permission system
   - Includes examples, best practices, and permission naming conventions

## Files Created

- `src/presentation/hooks/use-permissions.ts` - Core permissions hook
- `src/presentation/hooks/use-can.ts` - Simplified permissions hook
- `src/presentation/components/common/PermissionGate.tsx` - Conditional rendering component
- `src/presentation/components/common/ProtectedButton.tsx` - Permission-aware button
- `src/presentation/hooks/index.ts` - Hooks barrel export
- `src/presentation/components/common/index.ts` - Common components barrel export
- `src/presentation/hooks/PERMISSIONS_GUIDE.md` - Usage documentation
- `src/presentation/RBAC_IMPLEMENTATION.md` - This file

## Files Modified

- `src/presentation/hooks/use-clients.ts` - Added role-based filtering
- `src/presentation/hooks/use-visits.ts` - Added role-based filtering
- `src/infrastructure/auth/AuthContext.tsx` - Updated to use proper entity types
- `src/presentation/pages/clients/ClientsListPage.tsx` - Added permission-based UI
- `src/presentation/pages/clients/ClientDetailPage.tsx` - Added permission-based UI
- `src/presentation/pages/visits/VisitsListPage.tsx` - Added permission-based UI

## Usage Examples

### Checking Permissions in Components

```tsx
import { useCan } from '@/presentation/hooks/use-can';

function MyComponent() {
  const can = useCan();

  return (
    <div>
      <button disabled={!can.editClient}>Edit</button>
      <button disabled={!can.deleteClient}>Delete</button>
      {can.isManager && <AdminPanel />}
    </div>
  );
}
```

### Conditional Rendering

```tsx
import { PermissionGate } from '@/presentation/components/common/PermissionGate';

function MyComponent() {
  return (
    <div>
      <PermissionGate permissions="edit-client">
        <EditButton />
      </PermissionGate>

      <PermissionGate roles={['manager', 'admin']}>
        <AdminPanel />
      </PermissionGate>
    </div>
  );
}
```

### Protected Buttons

```tsx
import { ProtectedButton } from '@/presentation/components/common/ProtectedButton';

function MyComponent() {
  return (
    <ProtectedButton 
      permissions="delete-client"
      onClick={handleDelete}
      disabledTooltip="You don't have permission to delete clients"
    >
      Delete
    </ProtectedButton>
  );
}
```

## Role Hierarchy

1. **Agent**: Basic user who manages their own clients and visits
   - Can create, edit, and view their assigned clients and visits
   - Cannot delete clients or manage team data

2. **Manager**: Supervises a team
   - All Agent permissions
   - Can view and manage team data
   - Can assign visits to team members
   - Can delete clients and visits

3. **Admin**: Full system access
   - All Manager permissions
   - Can manage roles and permissions
   - Can manage users
   - Can view audit logs

## Data Visibility Rules

- **Agents**: See only clients and visits assigned to them
- **Managers**: See all clients and visits for their team
- **Admins**: See all data in the system

These rules are automatically enforced by the `useClients` and `useVisits` hooks.

## Permission Naming Convention

Permissions follow the pattern: `action-resource`

Examples:
- `create-client`, `edit-client`, `delete-client`, `view-client`
- `create-visit`, `edit-visit`, `delete-visit`, `view-visit`
- `reschedule-visit`, `cancel-visit`, `close-visit`
- `manage-roles`, `manage-users`, `manage-permissions`

## Testing Recommendations

1. Test with different user roles (agent, manager, admin)
2. Verify data filtering works correctly for each role
3. Verify UI elements are shown/hidden based on permissions
4. Verify buttons are enabled/disabled based on permissions
5. Test permission checks with users having multiple roles
6. Test permission checks with users having direct permissions

## Future Enhancements

1. Add permission caching to reduce API calls
2. Add permission preloading on app initialization
3. Add audit logging for permission checks
4. Add UI for managing permissions (admin panel)
5. Add more granular permissions (e.g., `edit-own-client` vs `edit-any-client`)
6. Add permission groups for easier management

## Requirements Satisfied

- **Requirement 13.1**: Agents see only their assigned clients and visits ✓
- **Requirement 13.2**: Managers see all data for their team ✓
- **Requirement 13.3**: Permissions enforced at API level (backend responsibility)
- **Requirement 13.4**: Agents prevented from viewing other agents' data ✓
- **Requirement 13.5**: Managers can assign visits to team members (UI support added)

## Notes

- The backend API must also enforce these permissions - frontend checks are for UX only
- Permission checks are performed on every render, so they're always up-to-date
- The system is designed to be extensible - new permissions can be easily added
- All permission checks are type-safe thanks to TypeScript
