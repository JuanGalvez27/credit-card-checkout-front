# Credit Card Checkout Frontend

A modern React application for processing credit card payments throughout an integrated onboarding flow. Built with **React**, **TypeScript**, **Redux Toolkit**, and **Tailwind CSS**.

## Features

-   **User Onboarding Flow**: Complete journey from product selection to payment and transaction status.
-   **State Management**: Redux Toolkit for efficient global state handling (Cart, Transaction).
-   **Styling**: Tailwind CSS for a responsive and modern design.
-   **Testing**: High test coverage (>80%) ensures reliability for critical flows.

## Architecture

The project follows a component-based architecture organized by feature and domain responsibility:

-   `src/app`: Application-wide configuration (Redux store, Router).
-   `src/components`: Reusable UI components (Buttons, Inputs, Cards).
-   `src/pages`: Main views representing the steps of the onboarding process.
-   `src/features`: Redux slices and domain logic (e.g., `transactionSlice.ts`).
-   `src/domain`: Types and Interfaces shared across the application.
-   `src/infrastructure`: API interaction layer (Axios).

## User Onboarding Process (Checkout Flow)

The application guides the user through the following steps:

1.  **Product Selection**: The user enters the platform and selects a product to purchase.
2.  **Checkout**: A secure form to input credit card details.
    -   *Logic*: Validates input and communicates with the backend to tokenize and process the payment.
3.  **Status**: Displays the final status of the transaction (Approved, Declined, or Error).

## Setup & Running

### Prerequisites

-   Node.js (v18+)
-   npm or yarn

### Installation

```bash
npm install
```

### Running Locally

```bash
npm run dev
```

The app will be available at standard Vite port (usually `http://localhost:5173`).

## Testing

The project maintains a high standard of code quality with **>80% test coverage**.

### Running Tests

To execute the unit and integration tests:

```bash
npm run test
```

### Checking Coverage

To verify the test coverage rubric:

```bash
npm run coverage
```

**Current Coverage Status:**
-   **Statements**: ~86%
-   **Functions**: ~83%
-   **Lines**: ~86%
