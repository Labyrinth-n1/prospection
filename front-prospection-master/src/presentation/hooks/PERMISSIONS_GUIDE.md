# Permission System Guide

This guide explains how to use the role-based access control (RBAC) system in VIGIPILOTE.

## Overview

The permission system provides three main utilities:

1. **`usePermissions`** - Core hook for checking permissions and roles
2. **`useCan`** - Simplified hook with predefined permission checks
3. **`PermissionGate`** - Component for conditional rendering based on permissions
4. **`ProtectedButton`** - Button component that auto-disables based on permissions

## Role-Based Data Filtering

Data filtering is automatically applied in the `useClients` and `useVisits` hooks:

- **Agents**: See only their assigned clients and visits
- **Managers**: See all data for their team
- **Admins**: See all data

This filtering happens automatically - you don't need to do anything special in your components.

## Using `usePermissions`

The `usePermissions` hook provides low-level permission checking:

```tsx
import { usePermissions } from '@/presentation/hooks/use-permissions';

function MyComponent() {
  const {
    user,
    hasRole,
    hasPermission,
    isAgent,
    isManager,
    isAdmin,
    canViewAllData,
    canViewOwnDataOnly,
  } = usePermissions();

  // Check specific role
  if (hasRole('manager')) {
    // Show manager-specific UI
  }

  // Check specific permission
  if (hasPermission('delete-client')) {
    // Show delete button
  }

  // Check multiple permissions (OR logic)
  if (hasAnyPermission(['edit-client', 'delete-client'])) {
    // User has at least one permission
  }

  // Check multiple permissions (AND logic)
  if (hasAllPermissions(['edit-client', 'delete-client'])) {
    // User has all permissions
  }
}
```

## Using `useCan`

The `useCan` hook provides a simpler API with predefined permission checks:

```tsx
import { useCan } from '@/presentation/hooks/use-can';

function ClientActions({ clientId }) {
  const can = useCan();

  return (
    <div>
      <button disabled={!can.editClient}>Edit</button>
      <button disabled={!can.deleteClient}>Delete</button>
      {can.isManager && <button>Assign to Team</button>}
    </div>
  );
}
```

Available checks in `useCan`:

### Role Checks
- `isAgent`, `isManager`, `isAdmin`
- `viewAllData`, `viewOwnDataOnly`

### Client Permissions
- `createClient`, `editClient`, `deleteClient`, `viewClient`, `convertClient`

### Visit Permissions
- `createVisit`, `editVisit`, `deleteVisit`, `viewVisit`
- `rescheduleVisit`, `cancelVisit`, `closeVisit`

### Follow-up Permissions
- `createFollowUp`, `editFollowUp`, `deleteFollowUp`, `viewFollowUp`

### Reminder Permissions
- `createReminder`, `editReminder`, `deleteReminder`, `viewReminder`

### Focal Point Permissions
- `createFocalPoint`, `editFocalPoint`, `deleteFocalPoint`

### Product Permissions
- `createProduct`, `editProduct`, `deleteProduct`

### Report Permissions
- `createReport`, `editReport`, `viewReport`

### Admin Permissions
- `manageRoles`, `manageUsers`, `managePermissions`, `viewAuditLog`

### Team Management
- `assignVisits`, `viewTeamData`, `manageTeam`

## Using `PermissionGate`

The `PermissionGate` component conditionally renders children based on permissions:

```tsx
import { PermissionGate } from '@/presentation/components/common/PermissionGate';

function MyComponent() {
  return (
    <div>
      {/* Show only for users with 'edit-client' permission */}
      <PermissionGate permissions="edit-client">
        <EditButton />
      </PermissionGate>

      {/* Show only for managers or admins */}
      <PermissionGate roles={['manager', 'admin']}>
        <AdminPanel />
      </PermissionGate>

      {/* Show only for users with ALL specified permissions */}
      <PermissionGate 
        permissions={['edit-client', 'delete-client']} 
        requireAll
      >
        <DangerZone />
      </PermissionGate>

      {/* Show fallback content when permission check fails */}
      <PermissionGate 
        permissions="view-reports"
        fallback={<p>You don't have access to reports</p>}
      >
        <ReportsPanel />
      </PermissionGate>
    </div>
  );
}
```

## Using `ProtectedButton`

The `ProtectedButton` component automatically disables based on permissions:

```tsx
import { ProtectedButton } from '@/presentation/components/common/ProtectedButton';

function ClientActions() {
  return (
    <div>
      <ProtectedButton 
        permissions="delete-client"
        onClick={handleDelete}
        disabledTooltip="You don't have permission to delete clients"
      >
        Delete Client
      </ProtectedButton>

      <ProtectedButton 
        roles={['manager', 'admin']}
        onClick={handleApprove}
      >
        Approve
      </ProtectedButton>
    </div>
  );
}
```

## Best Practices

1. **Use `useCan` for simple checks**: It's cleaner and more readable than `usePermissions`
2. **Use `PermissionGate` for conditional rendering**: Better than inline conditionals
3. **Combine with disabled state**: Even if a button is visible, disable it if the user can't perform the action
4. **Don't rely solely on frontend checks**: The backend must also enforce permissions
5. **Use descriptive permission names**: Follow the pattern `action-resource` (e.g., `edit-client`, `delete-visit`)

## Example: Complete Component

```tsx
import { useCan } from '@/presentation/hooks/use-can';
import { PermissionGate } from '@/presentation/components/common/PermissionGate';

function ClientDetailPage({ client }) {
  const can = useCan();

  return (
    <div>
      <h1>{client.name}</h1>
      
      <div className="actions">
        <PermissionGate permissions="edit-client">
          <button disabled={!can.editClient} onClick={handleEdit}>
            Edit
          </button>
        </PermissionGate>

        <PermissionGate permissions="delete-client">
          <button disabled={!can.deleteClient} onClick={handleDelete}>
            Delete
          </button>
        </PermissionGate>

        {can.isManager && (
          <button onClick={handleAssignToTeam}>
            Assign to Team
          </button>
        )}
      </div>

      {can.viewAllData ? (
        <TeamDataPanel />
      ) : (
        <PersonalDataPanel />
      )}
    </div>
  );
}
```

## Permission Names Reference

The system uses the following permission naming convention:

- **Format**: `action-resource`
- **Actions**: `create`, `edit`, `delete`, `view`, `manage`, `assign`, etc.
- **Resources**: `client`, `visit`, `follow-up`, `reminder`, `role`, `user`, etc.

Common permissions:
- `create-client`, `edit-client`, `delete-client`, `view-client`
- `create-visit`, `edit-visit`, `delete-visit`, `view-visit`
- `reschedule-visit`, `cancel-visit`, `close-visit`
- `create-follow-up`, `edit-follow-up`, `delete-follow-up`
- `create-reminder`, `edit-reminder`, `delete-reminder`
- `manage-roles`, `manage-users`, `manage-permissions`
- `assign-visits`, `view-team-data`, `manage-team`

## Role Hierarchy

The system has three main roles:

1. **Agent**: Basic user who manages their own clients and visits
2. **Manager**: Supervises a team, can view and manage team data
3. **Admin**: Full system access, can manage roles and permissions

Role inheritance:
- Managers have all Agent permissions plus team management
- Admins have all Manager permissions plus system administration
