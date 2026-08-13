# ProjectFlow — Frontend

React (JSX) SPA for project and task management with **dynamic permission-based UI**. The backend is the source of truth for auth and authorization.

---

## Quick start

```bash
cd frontend
npm install
```

Create `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev      # http://localhost:5173
npm run build    # production build
npm run preview  # preview production build
```

Ensure the backend is running and `FRONTEND_URL` in backend `.env` matches `http://localhost:5173`.

---

## Tech stack

| Layer | Choice |
|-------|--------|
| UI | React 19 (JSX) |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 |
| HTTP | Axios with interceptors |
| Icons | Lucide React |
| Animation | Framer Motion (modals, sidebar, page transitions) |

---

## Folder structure

```
src/
├── components/
│   ├── layout/       AppShell, Sidebar, Topbar
│   ├── rbac/         Can, ProtectedRoute, PermissionGate
│   ├── users/        User management components
│   ├── roles/        RolePermissionPicker
│   ├── projects/     (composed in pages)
│   ├── tasks/        (composed in pages)
│   └── ui/           Button, Modal, Table, Input, …
├── context/          AuthContext, authTokenStore
├── hooks/            useAuth, usePermissions, useUsers, useAsyncData
├── pages/            Route-level pages
├── routes/           AppRoutes
├── services/         API clients (api, auth, user, role, project, task)
└── utils/            permissions helpers, navigation config
```

---

## Application flow

### 1. App boot

```
Browser loads
  → AuthProvider mounts
  → GET /api/auth/me (cookie + Bearer if in memory)
  → On success: store user + accessToken in memory
  → On failure: redirect to /login
```

### 2. Authentication

| Step | What happens |
|------|----------------|
| Login | `POST /auth/login` → tokens in memory + HttpOnly cookies |
| Session | Access token lives in **memory only** (not localStorage) |
| Refresh | Axios interceptor catches 401 → `POST /auth/refresh-token` → retry |
| Logout | `DELETE /auth/logout` → clear memory + cookies |

**Axios setup** (`services/api.js`):

- Request interceptor: attach `Authorization: Bearer <token>`
- Response interceptor: auto-refresh on 401, then retry once
- `withCredentials: true` for cookies

### 3. Authorization (dynamic RBAC)

The UI never checks role names like `if (role === "admin")`. Everything is permission-driven.

**User object from backend:**

```js
{
  id, name, email,
  roles: ["admin"],
  permissions: ["projects:read", "users:create", ...]
}
```

**Permission helpers** (`hooks/usePermissions.js`):

```js
hasPermission("projects:create")
hasAnyPermission(["projects:update", "projects:delete"])
hasAllPermissions(["projects:read", "projects:update"])
```

**UI gating:**

```jsx
<Can permission="projects:create">
  <CreateProjectButton />
</Can>

<ProtectedRoute permission="users:read">
  <UsersPage />
</ProtectedRoute>
```

**Sidebar** filters navigation items by permission (`utils/navigation.js`). If the user lacks `projects:read`, the Projects link is hidden.

### 4. Typical user journey

```
/login
  ↓
/dashboard          (authenticated, no special permission)
  ↓
/roles              (needs roles:read)
  → Create role     (needs roles:create + admin on backend for POST)
  → Select permissions from seeded catalog
  ↓
/users              (needs users:read)
  → Create user     (needs users:create)
  → Assign roles    (needs users:update)
  ↓
/projects           (needs projects:read)
  → CRUD gated by projects:create|update|delete
  ↓
/tasks              (needs tasks:read)
  → CRUD gated by tasks:create|update|delete
```

---

## Pages & routes

| Route | Access | Description |
|-------|--------|-------------|
| `/login` | Public | Sign in |
| `/dashboard` | Authenticated | Stats from projects/tasks APIs |
| `/projects` | `projects:read` | Project list, search, filters |
| `/projects/:id` | `projects:read` | Project detail |
| `/tasks` | `tasks:read` | Task list, filters |
| `/tasks/:id` | `tasks:read` | Task detail |
| `/users` | `users:read` | User management |
| `/roles` | `roles:read` | Role management |
| `/profile` | Authenticated | Edit own profile |
| `/unauthorized` | Authenticated | 403 page |

There is **no Permissions page** — permissions are seeded in the backend and selected when creating/editing roles.

---

## Role permission picker behavior

When creating or editing a role (`components/roles/RolePermissionPicker.jsx`):

- Permissions start **unchecked**
- Selecting `create`, `update`, or `delete` in a section **auto-checks** that section's `:read` permission
- While other permissions in a section are selected, `:read` is **locked** (cannot uncheck)
- Unchecking all non-read permissions in a section **auto-unchecks** `:read`

Example: check `projects:create` → `projects:read` is added automatically.

---

## User management module

Located at `/users` with components in `components/users/`:

| Feature | Permission | API |
|---------|------------|-----|
| List / search | `users:read` | `GET /auth/users` |
| Create user | `users:create` | `POST /auth/users` |
| Edit user / roles / status | `users:update` | `PUT /auth/users/:id` |
| Delete user | `users:delete` | `DELETE /auth/users/:id` |

---

## Services layer

| Service | Backend base |
|---------|--------------|
| `auth.service.js` | `/auth/*` — login, me, logout |
| `userService.js` | `/auth/users` — CRUD |
| `roleService.js` | `/rbac/roles` — CRUD |
| `permissionService.js` | `/rbac/permissions` — list (used by role form) |
| `projectService.js` | `/projects` |
| `taskService.js` | `/tasks` |

Pages stay thin — they compose components and call hooks/services.

---

## Admin access in the UI

Users with the **`admin` role** receive the full permission catalog from the backend on login/me. That unlocks:

- All sidebar links
- All `<Can />` actions
- Full user and role management

The frontend does not special-case `"admin"` — it simply receives all permission strings and gates UI the same way as any other user.

---

## Data states

Every API-driven view handles:

- **Loading** — Skeleton / Spinner
- **Success** — Table / cards
- **Empty** — EmptyState component
- **Error** — ErrorState with retry

---

## Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:5000/api` | Backend API base URL |

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | ESLint |

---

## Full stack flow (diagram)

```
┌─────────────┐     cookies + Bearer      ┌─────────────┐
│   React UI  │ ◄──────────────────────► │  Express API │
│             │                           │              │
│ AuthContext │  user.permissions[]       │ verifyAuth   │
│ usePermissions                          │ verifyPermission
│ <Can />     │                           │ (admin bypass)
│ Sidebar     │                           │              │
└─────────────┘                           └──────┬───────┘
                                                 │
                                          ┌──────▼───────┐
                                          │  PostgreSQL  │
                                          │ users, roles │
                                          │ permissions  │
                                          │ projects     │
                                          │ tasks        │
                                          └──────────────┘
```

**Golden rule:** Backend controls who can do what. Frontend mirrors that with permission strings — never hardcoded role names.
#   t a s k - m a n g e m e n t - f r o n t e n d  
 