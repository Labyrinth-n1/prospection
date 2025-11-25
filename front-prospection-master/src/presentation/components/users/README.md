# User UI Components

This directory contains reusable UI components for displaying user information throughout the application.

## Components

### UserCard
A comprehensive card component displaying user summary information.

**Usage:**
```tsx
import { UserCard } from '@/presentation/components/users';

<UserCard 
  user={user} 
  showActions={true}
  onEdit={(user) => handleEdit(user)}
/>
```

**Features:**
- User avatar with initials
- Name and email display
- Status badge (active/inactive)
- Role badges
- Manager information
- User statistics (visits, reports, follow-ups, team size)
- Last login date
- Action buttons (view details, edit)

---

### UserStatusBadge
A badge component indicating whether a user is active or inactive.

**Usage:**
```tsx
import { UserStatusBadge } from '@/presentation/components/users';

<UserStatusBadge isActive={user.is_active} showIcon={true} />
```

**Props:**
- `isActive: boolean` - User's active status
- `showIcon?: boolean` - Whether to show check/x icon (default: true)
- `className?: string` - Additional CSS classes

**Variants:**
- Active: Green badge with checkmark
- Inactive: Red badge with X icon

---

### UserRoleBadge
A badge component displaying a user's role with appropriate styling.

**Usage:**
```tsx
import { UserRoleBadge } from '@/presentation/components/users';

<UserRoleBadge role="admin" showIcon={true} />
```

**Props:**
- `role: string` - Role name
- `showIcon?: boolean` - Whether to show role icon (default: true)
- `className?: string` - Additional CSS classes

**Role Variants:**
- **Admin**: Purple badge with crown icon
- **Manager**: Blue badge with shield icon
- **Agent**: Green badge with user icon
- **Default**: Gray badge for unknown roles

---

### UserHierarchyTree
A tree view component displaying users and their subordinates hierarchically.

**Usage:**
```tsx
import { UserHierarchyTree } from '@/presentation/components/users';

<UserHierarchyTree user={managerUser} level={0} />
```

**Features:**
- Expandable/collapsible tree nodes
- Visual hierarchy with indentation
- User avatars and basic info
- Status and role badges
- Subordinate count indicators
- Click to navigate to user details

**Props:**
- `user: UserResource` - Root user with subordinates
- `level?: number` - Tree depth level (default: 0)
- `className?: string` - Additional CSS classes

---

### TeamMembersWidget
A dashboard widget displaying team members for managers.

**Usage:**
```tsx
import { TeamMembersWidget } from '@/presentation/components/users';

<TeamMembersWidget maxMembers={5} />
```

**Features:**
- Displays team members list
- Shows member status and roles
- Limits display to specified number
- "View more" button for additional members
- Loading and error states
- Click to view member details

**Props:**
- `maxMembers?: number` - Maximum members to display (default: 5)
- `className?: string` - Additional CSS classes

**Data Source:**
Uses `useUserTeam()` hook to fetch current user's team members.

---

## Integration Examples

### In a User List Page
```tsx
import { UserCard } from '@/presentation/components/users';

function UsersPage() {
  const { data: users } = useUsers();
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {users?.data.map(user => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
```

### In a Dashboard
```tsx
import { TeamMembersWidget } from '@/presentation/components/users';

function DashboardPage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Other widgets */}
      <TeamMembersWidget maxMembers={5} />
    </div>
  );
}
```

### In a User Detail Page
```tsx
import { UserHierarchyTree, UserStatusBadge, UserRoleBadge } from '@/presentation/components/users';

function UserDetailPage() {
  const { data: user } = useUser(userId);
  
  return (
    <div>
      <div className="flex items-center gap-2">
        <h1>{user.name}</h1>
        <UserStatusBadge isActive={user.is_active} />
        {user.roles?.map(role => (
          <UserRoleBadge key={role.id} role={role.name} />
        ))}
      </div>
      
      {user.subordinates && user.subordinates.length > 0 && (
        <div className="mt-6">
          <h2>Team Hierarchy</h2>
          <UserHierarchyTree user={user} />
        </div>
      )}
    </div>
  );
}
```

## Styling

All components use:
- Tailwind CSS for styling
- shadcn/ui components (Card, Button, etc.)
- Lucide React icons
- Dark mode support via Tailwind's dark: prefix

## Type Safety

All components are fully typed with TypeScript and use types from:
- `@/domain/types/user.types.ts` - UserResource, UserListResource
- `@/domain/entities/user.entity.ts` - User, Role, Permission

## Accessibility

Components follow accessibility best practices:
- Semantic HTML elements
- Proper ARIA labels where needed
- Keyboard navigation support
- Color contrast compliance (WCAG AA)
- Screen reader friendly

## Performance

- Components use React best practices
- Memoization where appropriate
- Efficient re-rendering
- Lazy loading support
