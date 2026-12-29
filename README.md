# DentFlow 🦷

**A Modern Dental Clinic Management Platform**

DentFlow is a dental clinic management platform designed to simplify daily operations, improve patient management, and help dental professionals organize their workflow in one place.

The platform brings essential clinic management tools together through a modern and user-friendly interface.

## ✨ Features

- **Dashboard:** Overview of clinic activity and key statistics.
- **Patient Management:** Manage patient profiles and information.
- **Appointment Management:** Organize and track appointments.
- **Treatment Plans:** Create and manage patient treatment plans.
- **Dental Chart:** Visualize and manage dental information.
- **Medical Records:** Keep track of patient medical history.
- **Billing & Payments:** Manage invoices, billing, and payments.
- **Reports:** Access clinic performance and activity reports.
- **Authentication:** Secure authentication using Laravel Sanctum.
- **Clinic Settings:** Manage clinic information and preferences.

## 🛠️ Tech Stack

### Backend
- PHP
- Laravel 13
- MySQL
- Laravel Sanctum
- RESTful API

### Frontend
- React
- TypeScript
- TanStack Start
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide Icons

## 📁 Project Structure

```text
DentFlow/
├── dentflow-api/       # Laravel REST API
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── ...
│
└── front-end/          # React application
    ├── src/
    │   ├── components/
    │   ├── routes/
    │   └── ...
    └── ...
```

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd DentFlow
```

### 2. Backend Setup

```bash
cd dentflow-api

composer install

cp .env.example .env

php artisan key:generate
```

Configure your database credentials in the `.env` file, then run:

```bash
php artisan migrate

php artisan serve
```

The API will be available at:

```text
http://127.0.0.1:8000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd front-end

npm install
npm run dev
```

Configure the API base URL according to your local environment.

## 🔐 Authentication

DentFlow uses Laravel Sanctum to handle API authentication and protect secured endpoints.

## 🚀 Project Status

DentFlow is currently under active development. New features, improvements, and optimizations are being implemented as the platform evolves.

## 🎯 Vision

The goal of DentFlow is to provide dental clinics with a practical, modern, and efficient digital solution for managing their daily operations.

---

**Built with passion for better dental clinic management.** 🦷
