# Composants de Gestion des Rôles

Ce dossier contient les composants pour gérer les rôles et permissions dans l'application.

## Composants disponibles

### 1. RoleFormDialog
Dialogue pour créer ou modifier un rôle avec ses permissions.

**Utilisation :**
```tsx
import { RoleFormDialog } from '@/presentation/components/roles';

<RoleFormDialog
  open={isOpen}
  onOpenChange={setIsOpen}
  role={selectedRole} // null pour créer un nouveau rôle
  permissions={availablePermissions}
  onSuccess={() => {
    // Callback après succès
    loadRoles();
  }}
/>
```

### 2. DeleteRoleDialog
Dialogue de confirmation pour supprimer un rôle.

**Utilisation :**
```tsx
import { DeleteRoleDialog } from '@/presentation/components/roles';

<DeleteRoleDialog
  open={isOpen}
  onOpenChange={setIsOpen}
  role={roleToDelete}
  onSuccess={() => {
    // Callback après succès
    loadRoles();
  }}
/>
```

### 3. UserRolesManager
Composant pour gérer les rôles d'un utilisateur spécifique (à utiliser dans une page de détail).

**Utilisation :**
```tsx
import { UserRolesManager } from '@/presentation/components/roles';

<UserRolesManager
  userId={user.id}
  currentRoles={user.roles}
  onUpdate={() => {
    // Callback après mise à jour
    refetchUser();
  }}
/>
```

## Pages

### RolesListPage
Page principale pour lister et gérer tous les rôles du système.

**Route :** `/settings/roles`

**Permissions requises :** `manage-roles`

## Services API

Les composants utilisent le service `rolesService` qui expose les méthodes suivantes :

- `getRoles()` - Récupérer tous les rôles et permissions
- `getRole(id)` - Récupérer un rôle spécifique
- `createRole(data)` - Créer un nouveau rôle
- `updateRole(id, data)` - Mettre à jour un rôle
- `deleteRole(id)` - Supprimer un rôle
- `syncUserRoles(userId, roles)` - Synchroniser les rôles d'un utilisateur
- `syncUserPermissions(userId, permissions)` - Synchroniser les permissions d'un utilisateur

## Routes API utilisées

- `GET /admin/roles` - Liste des rôles et permissions
- `POST /admin/roles` - Créer un rôle
- `GET /admin/roles/{id}` - Détails d'un rôle
- `PUT /admin/roles/{id}` - Mettre à jour un rôle
- `DELETE /admin/roles/{id}` - Supprimer un rôle
- `POST /admin/users/{userId}/roles` - Synchroniser les rôles d'un utilisateur
- `POST /admin/users/{userId}/permissions` - Synchroniser les permissions d'un utilisateur
