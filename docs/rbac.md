# Granular RBAC Design

This document outlines a proposed approach for replacing fixed roles with a flexible permissions matrix.

## Data Model

### roles
- `id` (uuid, pk)
- `org_id` (uuid, fk -> orgs)
- `name`
- `description`
- `is_template` (boolean) – identifies default templates
- timestamps

### permissions
- `id` (uuid, pk)
- `key` – unique string such as `project:create`
- `description`

### role_permissions
- `role_id` (fk -> roles)
- `permission_id` (fk -> permissions)
- primary key (`role_id`,`permission_id`)

### member_roles
- `org_member_id` (fk -> org_members)
- `role_id` (fk -> roles)
- primary key (`org_member_id`,`role_id`)

### member_permissions (optional overrides)
- `org_member_id`
- `permission_id`
- `grant` boolean (true=allow, false=deny)

## API Endpoints

### `GET /orgs/{id}/roles`
Returns all roles defined for an org (templates and custom).

### `POST /orgs/{id}/roles`
Create a new custom role by providing a name and set of permission keys.

### `GET /orgs/{id}/members/{user_id}/permissions`
List effective permissions for a member along with assigned roles.

### `POST /orgs/{id}/members/{user_id}/permissions`
Assign roles or direct permission overrides to a member.

## Default Role Templates

Seed the following templates on first migration:
- **Owner** – full access including billing and role management.
- **Admin** – manage projects and members but not billing.
- **PM** – manage projects they own.
- **Viewer** – read‑only access.

Templates are stored in `roles` with `is_template=true` allowing organizations to clone and customize them.

## Conflict Resolution

Effective permissions are calculated as:
1. Start with union of permissions from all assigned roles.
2. Apply explicit member permission overrides where `grant=false` removes a permission and `grant=true` adds it.
3. In case of conflicting role definitions, a permission is considered granted if **any** assigned role grants it unless an explicit deny override exists.

This allows permissive defaults while giving admins the ability to explicitly deny sensitive actions.

## Migration Strategy

1. **Create tables**: `roles`, `permissions`, `role_permissions`, `member_roles`, `member_permissions`.
2. **Seed default templates** in `roles` and corresponding entries in `role_permissions`.
3. **Map existing fixed roles**:
   - Translate current role enums to the closest template (e.g., `ADMIN` → `Admin`).
   - Insert entries into `member_roles` for each existing org member.
4. **Remove old role columns/enums** once verification is complete.
5. Provide a fallback script to roll back assignments if issues arise.

