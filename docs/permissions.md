# 📌 Collabify – Permission Matrix

This document defines **who can do what** in the system.  
Permissions are split into **global roles** (platform-level) and **project roles** (per-project).

---

## 🌍 Global Roles (Platform Level)

| Action / Resource            | **ADMIN** | **USER**       | **GUEST**      |
| ---------------------------- | --------- | -------------- | -------------- |
| Create account               | ✅        | ✅             | ✅             |
| Create projects              | ✅        | ✅             | ❌             |
| View all projects            | ✅        | ❌             | ❌             |
| Manage any project           | ✅        | ❌             | ❌             |
| Delete any project           | ✅        | ❌             | ❌             |
| Manage users (promote, ban)  | ✅        | ❌             | ❌             |
| Invite users to projects     | ✅        | ✅ (their own) | ❌             |
| Access only invited projects | ✅        | ✅             | ✅ (as VIEWER) |

---

## 📂 Project Roles (Per Project via `ProjectMember`)

| Action / Resource          | **OWNER** | **MANAGER** | **MEMBER**          | **VIEWER** |
| -------------------------- | --------- | ----------- | ------------------- | ---------- |
| View project details       | ✅        | ✅          | ✅                  | ✅         |
| Edit project details       | ✅        | ✅          | ❌                  | ❌         |
| Delete project             | ✅        | ❌          | ❌                  | ❌         |
| Add/remove project members | ✅        | ✅          | ❌                  | ❌         |
| Assign roles               | ✅        | ❌          | ❌                  | ❌         |
| Create tasks               | ✅        | ✅          | ❌                  | ❌         |
| Assign tasks               | ✅        | ✅          | ❌                  | ❌         |
| Update tasks               | ✅        | ✅          | ✅ (own tasks only) | ❌         |
| Change task status         | ✅        | ✅          | ✅ (own tasks only) | ❌         |
| Comment on tasks           | ✅        | ✅          | ✅                  | ❌         |
| Delete comments            | ✅        | ✅          | ❌                  | ❌         |
| View tasks and comments    | ✅        | ✅          | ✅                  | ✅         |

---

## ⚖️ Key Notes

- **Admins** bypass all restrictions.
- **Owner** = project creator, always has highest authority in that project.
- **Manager** = team lead inside a project, manages tasks and members but cannot delete project.
- **Member** = contributor, responsible for their assigned tasks.
- **Viewer** = read-only, can see tasks and comments but not change them.
- **Guest (global)** = must be invited to projects, usually defaults to `VIEWER`.

---

## 🔗 Visual Diagram (Roles → Actions)

```mermaid
graph TD
  O[OWNER] --> O1[Assign Roles]
  O --> O2[Delete Project]
  O --> O3[Invite Members]
  O --> O4[Work on Tasks]

  M[MANAGER] --> M1[Assign Tasks]
  M --> M2[Invite Members]
  M --> M3[Work on Tasks]

  MEM[MEMBER] --> MEM1[Update Own Tasks]
  MEM --> MEM2[Comment on Tasks]
  MEM --> MEM3[Work on Tasks]
```

```mermaid
graph TD
  G[GUEST] --> G1[View Project if Invited]

  V[VIEWER] --> V1[Read Only Access]
```
