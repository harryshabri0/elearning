# 🎓 Modern E-Learning Platform

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-11.0-FFCA28?logo=firebase&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?logo=tailwind-css&logoColor=white)

A feature-rich, responsive E-Learning Management System (LMS) designed to facilitate seamless interaction between teachers and students. Built with the latest web technologies for speed, security, and scalability.

## 🚀 Features

### 🔐 Authentication & Security
- **Secure Sign-up/Login**: Powered by Firebase Authentication.
- **Role-Based Access Control (RBAC)**: Distinct dashboards and permissions for **Admins**, **Teachers**, and **Students**.
- **Protected Routes**: Ensures authorized access to specific pages.

### 🏫 Classroom Management
- **Create & Join Classes**: Teachers can easily create classes; students join via unique class codes.
- **Class Stream**: Real-time announcements and discussions.
- **assignments**: Create, distribute, and grade assignments.
- **Quizzes**: built-in quiz creator and taker.

### 📊 Dashboards
- **Student Dashboard**: View enrolled courses, upcoming deadlines, and grades.
- **Teacher Dashboard**: Manage classes, view student progress, and grade submissions.
- **Admin Panel**: User management and system-wide settings.

### 🎨 User Interface
- **Modern Design**: Clean, intuitive interface built with Tailwind CSS.
- **Responsive**: Fully optimized for desktops, tablets, and mobile devices.
- **Dark/Light Mode**: (Planned/Implemented) for user comfort.

## 🛠️ Tech Stack

**Frontend:**
- [React 19](https://react.dev/) - The library for web and native user interfaces.
- [Vite](https://vitejs.dev/) - Next Generation Frontend Tooling.
- [Tailwind CSS v4](https://tailwindcss.com/) - Rapidly build modern websites without ever leaving your HTML.
- [React Router v7](https://reactrouter.com/) - Client-side routing.
- [Lucide React](https://lucide.dev/) - Beautiful & consistent icons.

**Backend & Services:**
- [Firebase Authentication](https://firebase.google.com/docs/auth) - Identity handling.
- [Cloud Firestore](https://firebase.google.com/docs/firestore) - NoSQL cloud database for real-time data.
- [Firebase Hosting](https://firebase.google.com/docs/hosting) - Fast and secure web hosting.

## 📂 Project Structure

```
src/
├── components/       # Reusable UI components (Buttons, Inputs, Modals)
├── context/          # React Contexts (Auth, Theme, Data)
├── hooks/            # Custom React Hooks
├── lib/              # Utility libraries (Firebase config, helpers)
├── pages/            # Page components (Login, Dashboard, Classroom)
├── styles/           # Global styles and Tailwind configuration
├── App.jsx           # Main application entry point
└── main.jsx          # React DOM rendering
```

## ⚡ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A [Firebase](https://console.firebase.google.com/) project.

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/harryshabri0/elearning.git
   cd elearning
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory and add your Firebase credentials:

   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

## 📜 Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Starts the development server with HMR. |
| `npm run build` | Builds the app for production. |
| `npm run lint` | Runs ESLint to check for code quality issues. |
| `npm run preview` | Locally preview the production build. |

## 🤝 Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">
  Built with ❤️ by Harry Shabri
</p>
