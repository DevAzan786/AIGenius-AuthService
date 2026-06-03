# ⚡ AI-Genius Secure Core Authentication Subsystem

A secure, stateless, and role-based authentication and authorization subsystem built using **Node.js**, **Express**, **MongoDB**, and **JSON Web Tokens (JWT)**. This subsystem provides a rock-solid foundation for user session management, access token rotation, and robust Role-Based Access Control (RBAC).

---

## 🚀 Key Features

*   🔑 **Secure Stateless Authentication** — Token-based architecture using Short-lived Access Tokens (passed via Headers) and Long-lived Refresh Tokens (stored in secure HTTP-only, SameSite cookies).
*   🔄 **Silent Token Rotation** — Automatic refresh mechanisms to keep users securely logged in without interrupting their workflow.
*   🛡️ **Role-Based Access Control (RBAC)** — Structured permission levels allowing dynamic role-checks (`Admin`, `Premium_User`, `Free_User`).
*   🔒 **State-of-the-Art Security** — Password hashing utilizing `bcrypt` (10 salt rounds), secure cookies, CORS origin validation, and defense against common web vulnerabilities.
*   ⚡ **In-Memory Cache Purging Simulation** — Protected system administrative controls designed for cache purges.
*   🌱 **Auto-Seeding Database** — Instantly seeds standard test accounts (`Admin`, `Premium`, `Free`) upon initial connection if the database is empty.

---

## 🛠️ Architecture & Token Flow

Below is the conceptual flow showing how user credentials are exchanged for double tokens (Access + Refresh) and how protected endpoints utilize these tokens.

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client App
    participant Server as Express Server
    participant DB as MongoDB Database

    Note over Client, DB: Authentication Flow (Login)
    Client->>Server: POST /api/auth/login { email, password }
    Server->>DB: Query user by email
    DB-->>Server: Return User Object (Hashed Password)
    Server->>Server: Verify Password (bcrypt.compare)
    
    rect rgb(20, 30, 45)
        Note over Server: Issue Dual Tokens
        Server->>Server: Generate short-lived Access Token (JWT in JSON)
        Server->>Server: Generate long-lived Refresh Token (JWT in Cookie)
    end
    
    Server-->>Client: HTTP 200 { success: true, accessToken, user } + Set-Cookie (httpOnly, secure)

    Note over Client, DB: Accessing RBAC Protected Endpoint
    Client->>Server: GET /api/ai/premium-model (Headers: Authorization Bearer <accessToken>)
    Server->>Server: Verify Access Token Signature & Roles (Admin/Premium)
    Server-->>Client: HTTP 200 { success: true, ai_response }
```

### 🔄 Silent Refresh Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client App
    participant Server as Express Server

    Client->>Server: POST /api/auth/refresh (Cookie: refreshToken)
    Server->>Server: Verify Cookie Signature & Refresh Token Expiry
    Server->>Server: Generate New Short-lived Access Token
    Server-->>Client: HTTP 200 { success: true, accessToken }
```

---

## 📂 Project Structure

```text
ai-genius-auth/
├── .env.example            # Sample environment variables configuration
├── .gitignore              # Project-specific git ignore file
├── aigenius-postman.json   # Postman collection for automated testing
├── package.json            # Scripts & project dependencies
├── server.js               # Application entry point & middleware orchestrator
└── src/
    ├── config/
    │   └── db.js           # Mongoose configuration & database auto-seeder
    ├── middlewares/
    │   ├── authMiddleware.js # JWT verification and RBAC middleware
    │   └── errorHandler.js   # Centralized error handler
    ├── models/
    │   └── User.js         # Mongoose Schema for User (with hooks & methods)
    ├── routes/
    │   ├── aiRoutes.js     # Protected AI Model endpoints (RBAC)
    │   └── authRoutes.js   # Authentication controller entry points
    └── utils/
        └── tokenUtils.js   # Utility helpers to generate and verify JWTs
```

---

## ⚙️ Environment Configuration

To configure the application, create a `.env` file in the root directory (you can copy the structure from `.env.example`).

```ini
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ai-genius
JWT_SECRET=your_super_secret_access_token_key_here
JWT_REFRESH_SECRET=your_even_more_secret_refresh_token_key_here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

---

## 🏁 Quick Start Guide

Follow these steps to run the application locally:

### 1. Prerequisites
- **Node.js** (v16.x or higher)
- **MongoDB** running locally or a cloud instance (MongoDB Atlas)

### 2. Installation
Clone or navigate to the project directory and install the dependencies:
```bash
npm install
```

### 3. Setup Environment
Copy the example file to a live `.env` file:
```bash
cp .env.example .env
```
*(Make sure to adjust the `MONGODB_URI` or `JWT_SECRET` if needed)*

### 4. Running the Application

*   **Development Mode** (with automatic restarts on code changes):
    ```bash
    npm run dev
    ```
*   **Production Mode**:
    ```bash
    npm start
    ```

---

## 🧪 Testing with Postman

A fully configured Postman collection is included in the root folder to help you test the endpoints, token lifecycle, and role validation rules:

1. Import the file [aigenius-postman.json](file:///d:/MyCodes/web-assignment3/aigenius-postman.json) into Postman.
2. Ensure your local server is running on `http://localhost:5000`.
3. The collection is pre-configured with environment variables. Logging in as any user will **automatically populate** the `{{accessToken}}` collection variable for subsequent requests!

### 🔑 Seeding Users (Default Accounts)
When you connect to an empty database for the first time, the system seeds these accounts automatically:

| User Type | Email | Password | Role |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@ai-genius.com` | `password123` | `Admin` |
| **Premium Client** | `premium@ai-genius.com` | `password123` | `Premium_User` |
| **Free Tier Client** | `free@ai-genius.com` | `password123` | `Free_User` |

---

## 📡 API Endpoints Reference

### 🔐 Authentication (`/api/auth`)

*   **`POST /login`**
    *   Authenticates a user and returns a short-lived `accessToken` in the JSON payload, and sets a long-lived `refreshToken` cookie.
    *   *Body:* `{ "email": "free@ai-genius.com", "password": "password123" }`
*   **`POST /refresh`**
    *   Inspects the `refreshToken` cookie and issues a brand-new `accessToken`.
*   **`POST /logout`**
    *   Clears the cookie and invalidates the session client-side.

---

### 🧠 Protected AI Services (`/api/ai`)

*   **`GET /free-model`**
    *   Accessible to **all** authenticated users (`Free_User`, `Premium_User`, `Admin`).
    *   Requires `Authorization: Bearer <accessToken>`.
*   **`POST /premium-model`**
    *   Accessible **only** to `Premium_User` or `Admin` accounts.
    *   *Body:* `{ "prompt": "..." }`
*   **`DELETE /purge-cache`**
    *   Accessible **strictly** to the `Admin` role. Used to flush internal server states.

---

## 🛡️ Security Implementation Details

1.  **HttpOnly Cookies**: The `refreshToken` cookie is inaccessible to client-side scripts, protecting it from Cross-Site Scripting (XSS) attacks.
2.  **Stateless RBAC**: User identity and roles are embedded inside the encrypted JWT payload, removing the need for a database lookup on every authorization check.
3.  **Graceful Centralized Error Handling**: Ensures that internal system errors do not leak stack traces or server paths to end users.
