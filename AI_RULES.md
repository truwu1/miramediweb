# AI Rules for Mira Media Web Application

This document outlines the technical stack and guidelines for developing and modifying the Mira Media web application.

## Tech Stack Overview

*   **React**: The core library for building the user interface.
*   **TypeScript**: The primary language for all application code, providing type safety and improved developer experience.
*   **Tailwind CSS**: A utility-first CSS framework used for all styling, ensuring a consistent and responsive design.
*   **React Router**: Handles client-side routing and navigation within the single-page application.
*   **Supabase**: Serves as the backend-as-a-service for authentication, database management, and file storage.
*   **shadcn/ui**: A collection of re-usable components built with Radix UI and Tailwind CSS, used for common UI elements.
*   **Lucide React**: Provides a comprehensive set of customizable SVG icons for the application.
*   **React Helmet Async**: Manages document head tags (like title, meta descriptions, and SEO data) for each page.
*   **Vite**: The build tool used for fast development and optimized production builds.
*   **react-hot-toast**: A library for displaying toast notifications to the user.

## Library Usage Rules

To maintain consistency, performance, and best practices, please adhere to the following rules when making changes:

*   **UI Components**:
    *   **Prioritize shadcn/ui**: Always try to use components from `shadcn/ui` first for common UI elements (e.g., buttons, forms, modals, cards).
    *   **Custom Components**: If a required component is not available in `shadcn/ui` or needs significant custom behavior/styling, create a new, small, and focused React component in `src/components/` using Tailwind CSS.
*   **Styling**:
    *   **Tailwind CSS Only**: All styling must be done using Tailwind CSS utility classes. Avoid writing custom CSS files or inline styles unless absolutely necessary for specific, isolated cases (e.g., global resets, very complex animations not achievable with Tailwind).
    *   **Responsive Design**: Always ensure designs are responsive and look good on various screen sizes.
*   **Routing**:
    *   **React Router**: Use `react-router-dom` for all client-side navigation.
    *   **Route Definition**: Keep the main route definitions within `src/App.tsx`.
*   **Backend Interactions**:
    *   **Supabase**: All authentication, database queries, and file storage operations must be handled through the `supabase` client from `src/lib/supabase.ts`.
*   **Icons**:
    *   **Lucide React**: Use icons from the `lucide-react` library for all visual iconography.
*   **Head Management**:
    *   **React Helmet Async**: Use `react-helmet-async` for dynamically setting page titles, meta descriptions, and other `<head>` elements for SEO purposes.
*   **State Management**:
    *   **React Hooks**: For component-level state, use React's `useState` and `useReducer` hooks.
    *   **Global State**: For global application state, consider using React Context API if necessary, keeping implementations simple and focused.
*   **Notifications**:
    *   **react-hot-toast**: Use `react-hot-toast` for displaying all user feedback notifications (success, error, loading messages).
*   **File Structure**:
    *   **`src/pages/`**: For top-level views or pages.
    *   **`src/components/`**: For reusable UI components.
    *   **`src/lib/`**: For utility functions, API clients, and other shared logic.
    *   **New Files**: Create a new file for every new component or hook, no matter how small. Avoid adding new components to existing files.