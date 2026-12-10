
# PipelinePulse – CI/CD Build Health Dashboard

PipelinePulse is a full-stack web application designed to help development teams monitor CI/CD build history, track build statuses, and identify build failures through a centralised, user-friendly dashboard.

The project focuses on modern frontend development, efficient server-state management, REST API integration, and authentication.

## Problem Statement

Development teams often need to navigate multiple CI/CD pipelines to track build execution and identify failures.

PipelinePulse aims to simplify this process by providing a unified interface for monitoring build records, filtering results, and understanding build health across projects.

## Key Features

- Centralised project and build history dashboard
- Build status monitoring
- Server-side pagination and filtering
- Server-state management and caching using TanStack Query
- User registration and login
- JWT-based authentication and protected routes
- Loading, error, and empty states
- REST API integration
- Input validation and centralised error handling

## Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| TypeScript | Type safety |
| TanStack Query | Server-state management and caching |
| Axios | HTTP requests and API integration |
| React Router | Client-side routing |
| Tailwind CSS | UI styling |
| Vite | Development server and build tooling |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Server-side JavaScript runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Input validation |

## Application Architecture

```mermaid
flowchart TD
    A[React + TypeScript] --> B[TanStack Query]
    B --> C[Axios]
    C --> D[Node.js + Express REST API]
    D --> E[Mongoose]
    E --> F[(MongoDB)]
```

The frontend communicates with the backend through REST APIs. TanStack Query manages asynchronous data and caching, while Express handles API requests, authentication, validation, and database operations.

## Project Structure

```text
pipelinepulse/
├── client/          # React frontend
├── server/          # Express backend
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (a version compatible with the project dependencies)
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Devika1700/pipelinepulse.git
cd pipelinepulse
```

### 2. Install Dependencies

From the project root:

```bash
npm install
```

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

```env
NODE_ENV=development
PORT=5001
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
JWT_ACCESS_SECRET=replace_with_a_random_secret
ACCESS_TOKEN_TTL_SECONDS=900
REFRESH_TOKEN_TTL_DAYS=7
```

Use a securely generated JWT secret of at least 32 characters.

Never commit environment variables or credentials to GitHub.

### 4. Seed Sample Data

From the `server` directory:

```bash
npm run seed
```

This command is intended for populating the development database with sample build records.

### 5. Start the Backend

From the `server` directory:

```bash
npm run dev
```

Backend URL:

http://localhost:5001

### 6. Start the Frontend

Open another terminal and navigate to the `client` directory:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## Future Enhancements

- GitHub Actions and Jenkins integration
- Automated build data ingestion through webhooks
- Build success rate and failure trend analytics
- Detailed build log visualisation
- Real-time build status updates
- Automated testing
- Docker-based deployment

## Project Status

In active development.

PipelinePulse is a personal engineering project focused on applying modern frontend architecture, server-state management, REST API development, authentication, and database integration in a practical CI/CD monitoring use case.

## Author

**Devika A Nair**

Frontend Developer | React.js | JavaScript | TypeScript

- GitHub: https://github.com/Devika1700
