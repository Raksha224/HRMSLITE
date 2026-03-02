# 🏥 HRMS - Human Resource Management System

<div align="center">

![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)

**A modern, robust, and lightweight solution for managing employee records and attendance.**

[Features](#-features) • [Architecture](#-architecture) • [Getting Started](#-getting-started) • [Deployment](#-deployment)

</div>

---

## 🏗️ Architecture

This project is structured as a high-performance monorepo:

### 💻 Frontend
- **Framework**: `React.js` (v19) with `Vite` for lightning-fast HMR.
- **Styling**: Premium `Vanilla CSS` Design System with `Tailwind CSS` utilities.
- **Routing**: `React Router` for seamless SPA transitions.
- **Icons**: `Lucide React` for a clean, consistent UI.

### ⚙️ Backend
- **Framework**: `Django REST Framework` (DRF).
- **Runtime**: `Python 3.12`.
- **Database**: `PostgreSQL` managed via `dj-database-url`.
- **Security**: Configured for cross-origin flexibility and Vercel edge-layer security.

---

## ✨ Features

- 👤 **Employee Directory**: Comprehensive management with unique ID enforcement.
- 📅 **Attendance Tracking**: Real-time status updates and historical navigation.
- 📊 **Admin Dashboard**: Visual insights into workforce metrics.
- 🔒 **Edge Security**: Pre-configured security headers for deployment.
- 🌍 **Omni-CORS**: Seamless communication between Frontend and Backend.

---

## 🚀 Getting Started

### 📦 Backend Setup
1. **Navigate**: `cd Backend`
2. **Environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```
3. **Install & Run**:
   ```bash
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py runserver
   ```

### 🎨 Frontend Setup
1. **Navigate**: `cd Frontend`
2. **Install & Run**:
   ```bash
   npm install
   npm run dev
   ```

---

## ☁️ Deployment

Optimized for **Vercel** with dedicated configurations:

- **Frontend**: Automated SPA routing and enhanced security headers.
- **Backend**: WSGI-native deployment on Python 3.12 with edge-layer CORS support.

---

<div align="center">
Built with ❤️ for efficient HR management.
</div>
