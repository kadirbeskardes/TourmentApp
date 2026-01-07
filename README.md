# TourmentApp

[![.NET 9.0](https://img.shields.io/badge/.NET-9.0-512bd4?style=flat&logo=dotnet)](https://dotnet.microsoft.com/)
[![React Native](https://img.shields.io/badge/React_Native-Expo-000020?style=flat&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)

**TourmentApp** is a comprehensive full-stack solution designed for creating, managing, and participating in tournament-style voting tests. Whether it's choosing the best photo, deciding on a logo, or just a fun "this vs that" game, TourmentApp handles the logic of rounds, matchups, and statistical analysis across both Web and Mobile platforms.

## 🚀 Features

### Core Functionality
*   **Create Tests:** Users can define new tests with a title, description, and a set of options.
*   **Rich Options:** Options can include text and images (stored as binary data).
*   **Tournament Logic:** Automatic generation of rounds and matchups (Bracket/Swiss style logic implementation).
*   **Voting System:** Users vote on matchups (Option A vs Option B) to determine winners.
*   **Statistics:** View detailed performance metrics for each option.

### Web Application (`TourmentApp.Web`)
*   **Modern UI:** Built with ASP.NET Core MVC.
*   **API First:** Exposes a robust RESTful API for external consumers (like the mobile app).
*   **Authentication:** Secure Identity management with Cookie (Web) and JWT (API) authentication.
*   **Localization:** Built-in support for English (`en`) and Turkish (`tr`).
*   **Security:** Implements standard security headers, CORS policies, and CSRF protection.

### Mobile Application (`TourmentApp.Mobile`)
*   **Cross-Platform:** Built with React Native and Expo for iOS and Android.
*   **Smooth UX:** Native look and feel with animations and haptic feedback.
*   **Offline Ready:** (Planned) Robust error handling and state management.
*   **Theming:** Dark/Light mode support.

## 🏗 Architecture

The solution follows a Clean Architecture inspired structure:

*   **`TourmentApp.Core`**: The heart of the system. Contains domain entities (`User`, `Test`, `Round`, `Option`) and interfaces. Zero dependencies on external frameworks.
*   **`TourmentApp.Data`**: Implementation of data access using **Entity Framework Core** and **SQL Server**.
*   **`TourmentApp.Service`**: Business logic layer. Handles the rules for tournament generation, scoring, and user management.
*   **`TourmentApp.Web`**: The entry point for the backend. Hosts the MVC frontend and the Web API.
*   **`TourmentApp.Mobile`**: A standalone React Native application located in the root, communicating with the Web API.

## 🛠 Tech Stack

*   **Backend:** .NET 9.0, C#, ASP.NET Core
*   **Database:** SQL Server
*   **ORM:** Entity Framework Core
*   **Frontend (Web):** Razor Views, Bootstrap, jQuery (Standard MVC stack)
*   **Mobile:** React Native, Expo SDK 50+, TypeScript, Expo Router
*   **Monitoring:** Azure Application Insights

## 🏁 Getting Started

### Prerequisites
*   [.NET 9.0 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
*   [Node.js](https://nodejs.org/) (LTS version recommended)
*   [SQL Server](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) (LocalDB or Docker container)

### 1. Backend Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/TourmentApp.git
    cd TourmentApp
    ```

2.  **Configure Database:**
    Open `TourmentApp.Web/appsettings.json` and update the `DefaultConnection` string to point to your SQL Server instance.
    ```json
    "ConnectionStrings": {
      "DefaultConnection": "Server=(localdb)\mssqllocaldb;Database=TourmentAppDb;Trusted_Connection=True;MultipleActiveResultSets=true"
    }
    ```

3.  **Apply Migrations:**
    The application is configured to migrate automatically on startup in some environments, but you can manually apply them:
    ```bash
    dotnet ef database update --project TourmentApp.Data --startup-project TourmentApp.Web
    ```

4.  **Run the Web/API Project:**
    ```bash
    cd TourmentApp.Web
    dotnet run
    ```
    The server will start at `https://localhost:7154` (or similar, check console output).

### 2. Mobile Setup

1.  **Navigate to Mobile Directory:**
    ```bash
    cd TourmentApp.Mobile
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Configure API Endpoint:**
    Ensure the mobile app points to your local backend. Check `services/api.ts` or `.env` files. If running on a physical device, `localhost` won't work; use your machine's local IP address.

4.  **Start the App:**
    ```bash
    npx expo start
    ```
    Scan the QR code with the Expo Go app on your phone, or press `a` for Android Emulator / `i` for iOS Simulator.

## 🤝 Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
