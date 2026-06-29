# Smart Meeting Summary Generator 🎙️✨

An AI-powered web application that automatically converts messy meeting transcripts into structured summaries. It extracts key discussion points, main topics, critical decisions, and generates actionable task lists with assigned owners and due dates.

---

## 🚀 Features

- **Automated Summary**: Generates clean, readable summaries from lengthy transcripts.
- **Smart Extraction**: Automatically identifies and lists key discussion topics and decisions made during the meeting.
- **Action Item Tracker**: Extracts tasks, assigns them to team members, and sets deadlines.
- **AI Regeneration**: Allows regenerating specific decisions or action items with one click.
- **Meeting History**: Search and browse past summaries with a clean, searchable dashboard.

---

## 🛠️ Tech Stack

### Backend
- **Java 21** & **Spring Boot 3.x**
- **Spring Data JPA** & **Hibernate**
- **PostgreSQL** (Database)
- **Google Gemini 2.5 Flash API** (AI Processing)
- **Maven** (Dependency Management)

### Frontend
- **React** & **TypeScript**
- **Vite** (Build Tool)
- **Tailwind CSS** (Styling)
- **Axios** (API Client)

---

## 📋 Prerequisites

Before running the application, make sure you have the following installed:
- **Java Development Kit (JDK) 21**
- **Node.js** (v18.x or later) & **npm**
- **PostgreSQL** database server
- **Google Gemini API Key** (You can get one from [Google AI Studio](https://aistudio.google.com/))

---

## ⚙️ Configuration & Credentials Security

To keep your credentials secure and prevent API keys from leaking on GitHub, this project uses environment variables.

### 1. Set up Environment Variables

Before starting the applications, configure the following environment variables on your system:

#### **For Windows (PowerShell)**
```powershell
$env:GEMINI_API_KEY="your-actual-gemini-api-key"
$env:DB_USERNAME="your-database-username" # Default is 'postgres'
$env:DB_PASSWORD="your-database-password" # Default is 'root'
```

#### **For Linux / macOS**
```bash
export GEMINI_API_KEY="your-actual-gemini-api-key"
export DB_USERNAME="your-database-username" # Default is 'postgres'
export DB_PASSWORD="your-database-password" # Default is 'root'
```

Alternatively, you can create a `.env` file in the frontend folder for frontend settings, and set the environment variables globally or launch your IDE with them loaded.

---

## 📂 Project Structure

```
Smart Meeting Summary Generator/
│
├── meeting-summary-api/      # Spring Boot Backend REST API
│   ├── src/                  # Source files
│   ├── pom.xml               # Maven configuration
│   └── .gitignore            # Backend git exclusions
│
├── meeting-summary-ui/       # React + Vite + TypeScript Frontend
│   ├── src/                  # Source files
│   ├── package.json          # Node configuration
│   └── .gitignore            # Frontend git exclusions
│
└── .gitignore                # Global git exclusions
```

---

## 🏁 How to Run the Application

### Step 1: Set up the Database

1. Open your PostgreSQL tool (e.g., pgAdmin or `psql`).
2. Create a database named `meetingsummary`:
   ```sql
   CREATE DATABASE meetingsummary;
   ```
3. The database tables are automatically managed by Spring Data JPA's `ddl-auto=update` configuration.

---

### Step 2: Start the Backend (Spring Boot)

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd meeting-summary-api
   ```
2. Make sure the database credentials and `GEMINI_API_KEY` environment variables are set in your terminal session.
3. Build and run the project using Maven:
   ```bash
   mvn clean spring-boot:run
   ```
4. The backend server will start running on **`http://localhost:8080`**.

---

### Step 3: Start the Frontend (React + Vite)

1. Open a separate terminal and navigate to the frontend folder:
   ```bash
   cd meeting-summary-ui
   ```
2. Install the required Node packages:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the printed URL (typically **`http://localhost:5173`**).

---

## 🛡️ Git Exclusions (Avoiding Unnecessary Files)

We have pre-configured `.gitignore` files at both the root level and within sub-projects to ensure that:
- Dependencies (`node_modules/`) are not committed.
- Build artifacts (`target/`, `dist/`) are kept local.
- IDE configurations (`.vscode/`, `.idea/`) and system-generated files (`.DS_Store`) are excluded.
