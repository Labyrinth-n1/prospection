# Guide de Gestion des Rôles et Permissions

## Vue d'ensemble

Le système de gestion des rôles et permissions permet aux administrateurs de :
- Créer, modifier et supprimer des rôles
- Assigner des permissions à des rôles
- Gérer les rôles des utilisateurs
- Visualiser les permissions héritées

## Accès à la gestion des rôles

### Navigation
1. Connectez-vous avec un compte administrateur
2. Allez dans **Configuration** > **Rôles & Permissions**
3. Ou accédez directement à `/settings/roles`

### Permissions requises
- `manage-roles` : Pour accéder à la page de gestion des rôles

## Fonctionnalités

### 1. Liste des rôles
La page principale affiche tous les rôles sous forme de cartes avec :
- Nom du rôle
- Guard name (web par défaut)
- Liste des permissions assignées
- Actions : Modifier, Supprimer

### 2. Créer un rôle
1. Cliquez sur **Nouveau rôle**
2. Remplissez le formulaire :
   - **Nom** : Nom du rôle (ex: Manager, Agent, Admin)
   - **Guard Name** : Type de garde (web par défaut)
   - **Permissions** : Sélectionnez les permissions à assigner
3. Cliquez sur **Créer**

### 3. Modifier un rôle
1. Cliquez sur l'icône **Modifier** sur la carte du rôle
2. Modifiez le nom ou les permissions
3. Cliquez sur **Mettre à jour**

### 4. Supprimer un rôle
1. Cliquez sur l'icône **Supprimer** sur la carte du rôle
2. Confirmez la suppression

**Note :** Vous ne pouvez pas supprimer :
- Un rôle système
- Un rôle ayant des utilisateurs assignés

### 5. Gérer les rôles d'un utilisateur

#### Depuis la page de détail utilisateur
1. Allez sur la page de détail d'un utilisateur (`/users/{id}`)
2. Cliquez sur l'onglet **Rôles & Permissions**
3. Cliquez sur **Gérer les rôles**
4. Sélectionnez/désélectionnez les rôles
5. Cliquez sur **Enregistrer**

#### Depuis la liste des utilisateurs
1. Sélectionnez plusieurs utilisateurs (checkbox)
2. Cliquez sur **Actions groupées** > **Assigner des rôles**
3. Sélectionnez les rôles à assigner
4. Cliquez sur **Assigner**

## API Endpoints

### Rôles
- `GET /admin/roles` - Liste des rôles et permissions
- `POST /admin/roles` - Créer un rôle
- `GET /admin/roles/{id}` - Détails d'un rôle
- `PUT /admin/roles/{id}` - Mettre à jour un rôle
- `DELETE /admin/roles/{id}` - Supprimer un rôle

### Permissions
- `GET /admin/permissions` - Liste des permissions
- `PATCH /admin/permissions/{id}` - Mettre à jour une permission
- `POST /admin/roles/{id}/permissions` - Assigner des permissions à un rôle
- `DELETE /admin/roles/{id}/permissions` - Retirer des permissions d'un rôle

### Utilisateurs
- `POST /admin/users/{id}/roles` - Synchroniser les rôles d'un utilisateur
- `POST /admin/users/{id}/permissions` - Synchroniser les permissions d'un utilisateur
- `GET /v1/roles/list` - Liste simplifiée des rôles (pour les formulaires)

## Structure des données

### Role
```typescript
interface Role {
  id: number;
  name: string;
  guard_name: string;
  created_at: string | null;
  updated_at: string | null;
  permissions?: Permission[];
}
```

### Permission
```typescript
interface Permission {
  id: number;
  name: string;
  display_name: string | null;
  guard_name: string;
  parent_id: number | null;
  created_at: string | null;
  updated_at: string | null;
}
```

## Composants disponibles

### Pages
- `RolesListPage` - Page principale de gestion des rôles

### Composants
- `RoleFormDialog` - Formulaire de création/modification de rôle
- `DeleteRoleDialog` - Dialogue de confirmation de suppression
- `UserRolesManager` - Gestionnaire de rôles pour un utilisateur
- `UserRolesModal` - Modal de gestion des rôles (utilisé dans UserDetailPage)

### Services
- `rolesService` - Service API pour la gestion des rôles
- `usersService` - Service API pour la gestion des utilisateurs (inclut getRolesList)

## Exemples d'utilisation

### Créer un rôle "Commercial"
```typescript
await rolesService.createRole({
  name: 'Commercial',
  guard_name: 'web',
  permissions: [
    'view-clients',
    'create-client',
    'edit-client',
    'view-visits',
    'create-visit',
  ]
});
```

### Assigner un rôle à un utilisateur
```typescript
await rolesService.syncUserRoles(userId, ['Commercial', 'Agent']);
```

### Récupérer tous les rôles
```typescript
const { roles, permissions } = await rolesService.getRoles();
```

## Bonnes pratiques

1. **Nommage des rôles** : Utilisez des noms clairs et descriptifs (Manager, Agent, Admin)
2. **Permissions granulaires** : Assignez uniquement les permissions nécessaires
3. **Rôles système** : Ne supprimez jamais les rôles système (Admin, User)
4. **Hiérarchie** : Organisez les rôles par niveau de responsabilité
5. **Documentation** : Documentez les permissions de chaque rôle

## Dépannage

### Erreur : "Impossible de supprimer un rôle ayant des utilisateurs assignés"
**Solution :** Réassignez les utilisateurs à un autre rôle avant de supprimer

### Erreur : "Impossible de supprimer un rôle système"
**Solution :** Les rôles système ne peuvent pas être supprimés pour des raisons de sécurité

### Les permissions ne s'affichent pas
**Solution :** Vérifiez que l'API retourne bien les permissions avec le rôle (include=permissions)

## Support

Pour toute question ou problème, contactez l'équipe de développement.
