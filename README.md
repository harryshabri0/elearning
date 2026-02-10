# E-Learning Platform

A modern e-learning platform built with React, Vite, Firebase, and Tailwind CSS. This application allows for user authentication, classroom management, and more.

## Features

- **Authentication**: Secure login and signup using Firebase Authentication.
- **Classroom Management**: Create and join classrooms (Teacher/Student roles).
- **Real-time Data**: Utilizes Firestore for real-time data persistence.
- **Responsive Design**: Styled with Tailwind CSS for a seamless mobile and desktop experience.

## Tech Stack

- **Frontend**: React (Vite)
- **Styling**: Tailwind CSS, Lucide React (Icons)
- **Backend/BaaS**: Firebase (Auth, Firestore, Hosting)

## Getting Started

### Prerequisites

- Node.js installed
- Firebase project setup

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/harryshabri0/elearning.git
   cd elearning
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env` file in the root directory and add your Firebase config:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

## License

This project is open source and available under the [MIT License](LICENSE).
