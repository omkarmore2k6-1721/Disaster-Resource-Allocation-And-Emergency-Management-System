# Frontend Testing Guide

This guide outlines the complete testing strategy for the Disaster Resource Allocation System's React frontend. 

## 1. Forms and Validation

The UI heavily relies on forms for creating disasters, registering victims, and requesting resources. You should test these scenarios:

### Victim Registration Form
- **Required Fields**: Attempt to submit the form empty. Ensure the browser or custom validation prevents submission.
- **Data Formats**: Enter an invalid phone number format in `contact_info`. Ensure it highlights the error.
- **API Failure State**: Mock an API failure (e.g., 500 error from backend). Verify that an error toast or alert is shown to the user without crashing the app.
- **Success State**: Submit valid data. Ensure the form clears, a success message appears, and the user is optionally redirected.

### Resource Allocation Form
- **Quantity Limits**: Ensure the number input cannot exceed the `available_quantity` of the selected resource.
- **Negative Values**: Ensure the quantity input rejects negative numbers.

## 2. Data Tables and Display

The Dashboard and Disasters pages use data tables to display massive amounts of information.

### Disasters Table
- **Sorting**: Click the column headers (e.g., Severity, Date). Ensure the data sorts correctly ascending and descending.
- **Filtering**: Use a search bar to filter by location. Ensure only matching rows are displayed.
- **Status Indicators**: Verify that 'Critical' severities render with a distinct color (e.g., red badge) compared to 'Low'.

### Pagination (If applicable)
- Verify that requesting page 2 correctly offsets the API call and updates the UI state.

## 3. API Integration & Authentication

### Token Management
- **Expired Token**: Wait for the JWT token to expire (or clear it from localStorage). Attempt an action. Ensure the app gracefully logs the user out and redirects to the Login page.
- **Unauthorized Role**: Log in as a 'Viewer'. Attempt to access the "Create Disaster" route. Ensure the frontend router blocks the rendering and shows a "Forbidden" message.

### Loading States
- **Network Latency**: Throttle your network using Chrome DevTools (Fast 3G). Ensure that loading spinners or skeleton screens appear while data is fetching, preventing users from clicking buttons multiple times.

## Recommended Tools

If you choose to automate these tests, we recommend adding the following tools to the Vite project:

```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom jsdom
```

*Example Unit Test for a Component:*
```jsx
import { render, screen } from '@testing-library/react';
import { DisasterTable } from './DisasterTable';

test('renders table with correct headers', () => {
    render(<DisasterTable data={[]} />);
    expect(screen.getByText('Disaster Name')).toBeInTheDocument();
    expect(screen.getByText('Severity')).toBeInTheDocument();
});
```
