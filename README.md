# 📡 Collabify API

Collabify API is a **backend service** designed to power collaborative applications with **scalable RESTful endpoints, role-based permissions, and real-time capabilities**.

## ✨ Features

- ⚡ **RESTful API** with Express.js
- 🔐 **Authentication & Authorization** (JWT & cookies)
- 👥 **Role-based access control (RBAC)** with permissions matrix
- 🗄️ **MongoDB + Mongoose ODM** for data persistence
- 🛠️ **Modular architecture** (services, routes, controllers)
- 📊 **Extensible for real-time** features (WebSockets / Socket.io ready)

---

## 🛠️ Tech Stack

- [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/) (via [Mongoose](https://mongoosejs.com/))
- [TypeScript](https://www.typescriptlang.org/)
- [JWT](https://jwt.io/) + [cookie-parser](https://www.npmjs.com/package/cookie-parser)
- [Morgan](https://www.npmjs.com/package/morgan) (logging)
- [CORS](https://expressjs.com/en/resources/middleware/cors.html)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [MongoDB](https://www.mongodb.com/try/download/community) (local or Atlas)

### Installation

```bash
git clone https://github.com/yourusername/collabify_api.git
cd collabify_api
npm install

npm run dev   # Development mode with hot reload
npm start     # Production mode
```
