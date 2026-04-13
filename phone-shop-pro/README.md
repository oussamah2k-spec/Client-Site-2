# BIZZINE CARS

## Overview
BIZZINE CARS is a modern car rental application built with React and Firebase. It features a user-friendly interface for customers and a robust admin dashboard for managing bookings in real-time. This project aims to provide a seamless rental experience while maintaining a comprehensive booking management system for administrators.

## Features
- **User Authentication**: Secure login and registration using Firebase Authentication.
- **Product Management**: Browse and view product details with a responsive design.
- **Shopping Cart**: Add products to the cart and proceed to checkout.
- **Admin Dashboard**: Manage orders with real-time updates, including confirmation and cancellation of orders.
- **Responsive Design**: Optimized for both desktop and mobile devices.

## Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd phone-shop-pro
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Create a `.env` file based on the `.env.example` file and configure your Firebase credentials.

## Usage
1. Start the development server:
   ```
   npm run dev
   ```
2. Open your browser and navigate to `http://localhost:3000`.

## Admin Dashboard
- Access the admin dashboard at `/admin`.
- View and manage orders at `/admin/orders`.
- Use the order filters to sort and search through orders.

## Real-Time Updates
The application uses Firebase's real-time database to listen for updates on orders. This ensures that the admin dashboard reflects the latest order statuses without needing to refresh the page.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for details.

## Acknowledgments
- [React](https://reactjs.org/)
- [Firebase](https://firebase.google.com/)
- [React Router](https://reactrouter.com/) for routing.