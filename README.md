# 🛡️ FocusGuard — AI-Powered Productivity Ecosystem

![FocusGuard Banner](https://img.shields.io/badge/Status-Production_Ready-success?style=for-the-badge)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![Chrome Extension](https://img.shields.io/badge/Manifest_V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-626CD9?style=for-the-badge&logo=Stripe&logoColor=white)

FocusGuard is a premium, full-stack **Productivity SaaS** designed to help users eliminate distractions, track their focus, and achieve deep work. 

Built with enterprise-grade architecture, it features a **Manifest V3 Chrome Extension** connected in real-time via WebSockets to a robust **NestJS Backend** and an **Angular 17+ Admin Dashboard**.

## ✨ Key Features

- **⏱️ Advanced Pomodoro Timer**: Real-time sync between the browser extension and web dashboard.
- **🚫 Smart Site Blocker**: DNS-level blocking (DeclarativeNetRequest) of distracting websites with custom categories.
- **📊 AI Analytics**: Heatmaps, productivity scoring, and session history tracking.
- **💳 SaaS Monetization**: Integrated Stripe checkout and webhooks for Pro subscriptions.
- **🐳 Enterprise Deployment**: Full Docker Compose setup for PostgreSQL, Nginx, and Node.js.

---

## 🏗️ Monorepo Architecture

This project is divided into three distinct modules:

### 1. `/backend` (NestJS)
The brain of the operation. A modular REST API that handles JWT authentication, Stripe webhooks, database operations (TypeORM), and Socket.io events.
- **Tech**: NestJS, TypeORM, SQLite (Dev) / PostgreSQL (Prod), Swagger, Stripe SDK.
- **Run**: `cd backend && npm run start:dev`
- **Docs**: Available at `http://localhost:3000/api/docs`

### 2. `/dashboard` (Angular)
A high-end, glassmorphism-styled admin panel for users to manage their productivity, tasks, and subscriptions.
- **Tech**: Angular 17+ (Standalone Components), RxJS, Socket.io-client, SCSS.
- **Run**: `cd dashboard && npm run start`
- **URL**: `http://localhost:4200`

### 3. `/extension` (Chrome MV3)
The user-facing browser extension that injects blocking logic and provides a quick-access timer.
- **Tech**: Vanilla JS, Chrome Extensions API (Manifest V3), DeclarativeNetRequest.
- **Install**: Load unpacked directory `extension` in `chrome://extensions/`.

---

## 🚀 Quick Start (Local Development)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/focusguard.git
   cd focusguard
   ```

2. **Start the Backend**
   ```bash
   cd backend
   npm install
   # Create a .env file based on environment variables
   npm run start:dev
   ```

3. **Start the Dashboard**
   ```bash
   cd dashboard
   npm install
   npm run start
   ```

4. **Load the Extension**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable **Developer mode** (top right)
   - Click **Load unpacked** and select the `/extension` folder.

---

## 🐳 Production Deployment

This project includes a `docker-compose.yml` for easy deployment to platforms like Render, DigitalOcean, or AWS.

```bash
# Build and run the entire stack (Postgres + Backend + Frontend)
docker-compose up --build -d
```

> **Note on Stripe**: To enable the Pro upgrade flow, ensure you set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in your production environment variables.

---
*Architected for high performance and deep focus.*
