# MERN RBAC Demo

A production-style MERN (MongoDB, Express, React, Node.js) application demonstrating:

1. **Role-Based Access Control (RBAC)** - Users have roles that determine their permissions
2. **Permission-Based Authorization** - Fine-grained control over what actions users can perform
3. **Ownership/Relationship-Based Access** - Users can only access resources they're related to

This project is designed for learning, with explicit, readable, and well-commented code.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ AuthContext │  │ ProtectedRoute │  │ Permission Helpers    │  │
│  │ (user/role) │  │ (route guard)   │  │ (can, hasRole)       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ requireAuth │ → │requirePermission│ → │requirePropertyAccess│  │
│  │ (JWT verify)│  │ (role check)  │  │ (ownership check)     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│                              │                                   │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                     CONTROLLERS                          │    │
│  │    (Business logic - NO authorization logic here!)       │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## 🔐 Access Control Layers

### 1. Role-Based Access Control (RBAC)

Users are assigned one of three roles:

| Role | Description |
|------|-------------|
| `SUPER_ADMIN` | Manages owners and all properties (view, update, delete) but **cannot create** |
| `OWNER` | Can create and fully manage their own properties |
| `MANAGER` | Limited access to assigned properties |

### 2. Permission-Based Authorization

Permissions are mapped to roles:

| Permission | SUPER_ADMIN | OWNER | MANAGER |
|------------|-------------|-------|---------|
| `property:create` | ❌ | ✅ | ❌ |
| `property:view` | ✅ | ✅ | ✅ |
| `property:update` | ✅ | ✅ | ❌ |
| `property:delete` | ✅ | ✅ | ❌ |
| `tenant:create` | ✅ | ✅ | ✅ |
| `tenant:update` | ✅ | ✅ | ✅ |
| `rent:view` | ✅ | ✅ | ❌ |
| `rent:collect` | ✅ | ❌ | ✅ |

**Key Point:** Super Admin manages existing properties but doesn't create new ones. Owners are responsible for adding properties to the system.

### 3. Ownership/Relationship-Based Access

Even with the right permission, users can only access resources they're related to:

- **SUPER_ADMIN**: Can access and manage ALL properties (bypasses ownership checks)
- **OWNER**: Can only access properties they own
- **MANAGER**: Can only access properties they're assigned to

## 📁 Project Structure

```
RBAC/
├── backend/
│   └── src/
│       ├── config/           # Configuration and environment
│       ├── controllers/      # Route handlers (business logic only)
│       ├── middleware/       # Auth & authorization middleware
│       │   ├── auth.ts       # JWT verification
│       │   └── authorize.ts  # Role, permission, ownership checks
│       ├── models/           # Mongoose schemas
│       │   ├── User.ts
│       │   ├── Property.ts
│       │   └── PropertyUser.ts
│       ├── permissions/      # Permission constants and mapping
│       │   ├── constants.ts  # Permission definitions
│       │   └── roles.ts      # Role-permission mapping
│       ├── routes/           # API route definitions
│       ├── scripts/          # Database seeding
│       └── utils/            # JWT and database utilities
│
└── frontend/
    └── src/
        ├── components/       # Reusable UI components
        │   ├── Navbar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/          # React Context for auth state
        │   └── AuthContext.jsx
        ├── pages/            # Page components
        │   ├── LoginPage.jsx
        │   ├── PropertyListPage.jsx
        │   ├── PropertyDetailPage.jsx
        │   └── CreatePropertyPage.jsx
        ├── services/         # API client and services
        └── styles/           # Global CSS
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone and Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Create a `.env` file in the `backend` directory:

```env
MONGODB_URI=mongodb://localhost:27017/rbac_demo
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This creates test accounts:

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | password123 | SUPER_ADMIN |
| owner1@example.com | password123 | OWNER |
| owner2@example.com | password123 | OWNER |
| manager1@example.com | password123 | MANAGER |
| manager2@example.com | password123 | MANAGER |

### 4. Start the Applications

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with email/password |
| POST | `/api/auth/register` | Register new user |
| GET | `/api/auth/me` | Get current user info |

### Properties

| Method | Endpoint | Required Permission | Ownership Check |
|--------|----------|---------------------|-----------------|
| GET | `/api/properties` | - | Returns only accessible properties |
| POST | `/api/properties` | `property:create` | - |
| GET | `/api/properties/:id` | `property:view` | Must have access |
| PUT | `/api/properties/:id` | `property:update` | Must have access |
| DELETE | `/api/properties/:id` | `property:delete` | Must be owner |
| POST | `/api/properties/:id/assign-manager` | - | Must be owner |
| DELETE | `/api/properties/:id/managers/:userId` | - | Must be owner |

## 🔑 Key Concepts

### Middleware Chain

Authorization is implemented through a chain of middleware:

```typescript
router.delete(
  '/:id',
  requireAuth,                              // 1. Verify JWT, attach user
  requirePermission(PERMISSIONS.PROPERTY_DELETE), // 2. Check permission
  requirePropertyOwner('id'),               // 3. Check ownership
  deleteProperty                            // 4. Controller handles business logic
);
```

### Frontend Permission Checks

```jsx
// Using the can() helper
const { can } = useAuth();
if (can(PERMISSIONS.PROPERTY_CREATE)) {
  // Show create button
}

// Using the CanView component
<CanView permission={PERMISSIONS.PROPERTY_DELETE}>
  <button>Delete</button>
</CanView>
```

### Super Admin Bypass

Super Admin bypasses ALL access control checks:

```typescript
function isSuperAdmin(req: Request): boolean {
  return req.user?.role === ROLES.SUPER_ADMIN;
}

// In middleware
if (isSuperAdmin(req)) {
  return next(); // Skip all checks
}
```

## 🧪 Testing Access Control

Try these scenarios to understand the access control:

1. **Login as Manager** → Can view assigned properties, cannot create new ones
2. **Login as Owner** → Can create properties, becomes owner automatically
3. **Login as Super Admin** → Can do everything, sees all properties
4. **Owner creates property** → Assign a manager, then login as that manager
5. **Manager tries to delete** → Should be denied (permission + ownership)

## 📚 Learning Points

### Why separate Role, Permission, and Ownership checks?

- **Roles** are coarse-grained (who you are)
- **Permissions** are fine-grained (what you can do)
- **Ownership** is relationship-based (what you have access to)

Example: A Manager has `tenant:create` permission, but can only create tenants in properties they manage.

### Why no authorization logic in controllers?

Separation of concerns:
- **Middleware**: Decides IF the request should proceed
- **Controller**: Handles the business logic AFTER authorization passes

This makes authorization:
- Reusable across routes
- Easy to audit
- Consistent

### Frontend authorization is for UX only

The frontend checks are for user experience (hiding buttons users can't use).
The **backend is the source of truth** - it validates every request.

## 🛠️ Extending the System

### Adding a new permission

1. Add to `backend/src/permissions/constants.ts`
2. Add to role mapping in `backend/src/permissions/roles.ts`
3. Add to frontend `PERMISSIONS` in `AuthContext.jsx`
4. Use in middleware: `requirePermission(PERMISSIONS.NEW_PERMISSION)`

### Adding a new role

1. Add to `ROLES` in `backend/src/permissions/roles.ts`
2. Define permissions for the role in `ROLE_PERMISSIONS`
3. Add to frontend `ROLES` in `AuthContext.jsx`

## 📝 License

MIT - Feel free to use this as a template for your projects!
