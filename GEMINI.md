---
agent: "agent"
---
# Project Overview

This project is a React-based single-page application (SPA) that provides a secure user authentication flow. It is designed to work with a backend that will be implemented in both Go and Python.

## Technologies Used

- **React**: A JavaScript library for building user interfaces.
- **Vite**: A fast build tool for modern web projects.
- **TypeScript**: A typed superset of JavaScript that compiles to plain JavaScript.
- **Tailwind CSS**: A utility-first CSS framework for rapid UI development.
- **Zustand**: A small, fast and scalable bearbones state-management solution for React.
- **React Router**: A standard library for routing in React.
- **Zod**: A TypeScript-first schema declaration and validation library.
- **Axios**: A promise-based HTTP client for the browser and Node.js.
- **ESLint**: A tool for identifying and reporting on patterns found in ECMAScript/JavaScript code.

## Architecture

The project follows a clean architecture with a clear separation of concerns:

- **Presentation Layer**: The UI components, located in `src/presentation`, are responsible for rendering the user interface.
- **Application Layer**: The state management logic, located in `src/store`, is responsible for managing the application's state. The `useAuthStore` is a central piece of this layer, handling the authentication lifecycle.
- **Infrastructure Layer**: The `src/server` directory contains the code that interacts with the backend API. The `AuthServer.ts` file encapsulates all the API calls related to authentication.

## Building and Running

### Prerequisites

- [Node.js](https://nodejs.org/en/) (v18 or higher)
- [Bun](https://bun.sh/) (or npm/yarn)

### Installation

```bash
bun install
```

### Development

To start the development server, run:

```bash
bun run dev
```

The application will be available at `http://localhost:5173`.

### Build

To build the application for production, run:

```bash
bun run build
```

The production-ready files will be located in the `dist` directory.

### Linting

To lint the code, run:

```bash
bun run lint
```

## Development Conventions

- **State Management**: The project uses Zustand for state management. The `useAuthStore` is the single source of truth for authentication-related state.
- **Styling**: The project uses Tailwind CSS for styling. Utility classes are preferred over custom CSS.
- **API Interaction**: All API interactions are handled by the `AuthServer.ts` file. This provides a single point of contact with the backend.
- **Routing**: The project uses React Router for routing. Protected routes are implemented using the `ProtectedRoute` component.
- **Code Style**: The project uses ESLint to enforce a consistent code style.
