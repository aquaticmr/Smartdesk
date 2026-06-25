# SmartDesk 🚀

SmartDesk is a modern, state-of-the-art internal IT service desk application. It leverages a Spring Boot backend, a React/Vite frontend, and a Python FastAPI service for AI-powered priority triage and similarity search, all connected to a PostgreSQL database hosted on Supabase.

---

## 🛠️ Architecture & Tech Stack

The application is structured into three main components:

1. **Backend (`/Backend`)**: 
   - **Framework**: Spring Boot (Java 17) with Spring Data JPA & Spring Security.
   - **Database**: PostgreSQL (Supabase) with connection pooler PgBouncer.
   - **Access Control**: Role-based routing (`ROLE_EMPLOYEE`, `ROLE_AGENT`, `ROLE_ADMIN`). Enforces that only the assigned agent or an admin can update a ticket's status once claimed.
   - **Database Seeder**: Dynamically seeds 5 support agents with the `ROLE_AGENT` role on startup.

2. **Frontend (`/frontend`)**:
   - **Framework**: React.js with Vite.
   - **Styling**: Premium, customized glassmorphic design system using CSS variables (dark mode, sleek color indicators, animations).
   - **Real-Time feel**: Refreshes dynamic metrics and workloads on view switching.

3. **AI Service (`/ai`)**:
   - **Framework**: FastAPI (Python 3.10+).
   - **Features**: 
     - **Triage**: Auto-predicts ticket priority (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) using NLP heuristics or Gemini/GPT-4o fallback API.
     - **Embeddings**: Computes text embeddings using OpenAI or a local sine-based normalized algorithm.
     - **Vector Similarity**: Local SQLite vector store indexing and query-to-ticket cosine similarity search (returns relevant similar issues).

---

## ✨ Features

- **Dynamic Seeding**: Automatically seeds 5 internal agent accounts in Supabase:
  - **Rohan Verma** (`rohan.verma@acme.com`)
  - **Kavya Iyer** (`kavya.iyer@acme.com`)
  - **Dev Malhotra** (`dev.malhotra@acme.com`)
  - **Aditi Sharma** (`aditi.sharma@acme.com`)
  - **Rahul Sen** (`rahul.sen@acme.com`)
- **Manual Ticket Claiming**: When a user raises a ticket, it starts as `Unassigned`. Any agent can click **"Assign to me"** to claim it.
- **Granular Security**: Once a ticket is assigned, editing controls are locked. Only the assigned agent or an admin can update the status or resolve it. Other agents see a clean alert detailing who has the ticket.
- **Dynamic Workload Insights**: Calculates and displays active and closed ticket workload metrics dynamically based on live database queries.
- **Role-Based Landing**: Automatically detects user roles upon mounting (routing agents to the queue, and employees to their desk).
- **Supabase Connection Pooling Support**: Configured with `prepareThreshold=0` to ensure seamless compatibility with Supabase's transaction pooler (PgBouncer).

---

## 🚀 Getting Started

### 1. Prerequisites
- **Java**: JDK 17
- **Node.js**: v18+
- **Python**: v3.10+
- **Maven**: (Maven wrapper `mvnw` is included in Backend)

### 2. Running the AI Service
1. Navigate to the `/ai` directory:
   ```bash
   cd ai
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI server:
   ```bash
   python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
   ```

### 3. Running the Backend
1. Navigate to the `/Backend` directory:
   ```bash
   cd Backend
   ```
2. Verify the Supabase configuration in `src/main/resources/application.yml`.
3. Start the Spring Boot application:
   ```bash
   # On Windows:
   .\mvnw spring-boot:run
   # On macOS/Linux:
   ./mvnw spring-boot:run
   ```

### 4. Running the Frontend
1. Navigate to the `/frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

---

## 🔑 Default Credentials for Testing

You can log in as any of the seeded agents using local credentials:

- **Email**: `rohan.verma@acme.com` (or `kavya.iyer@acme.com`, `dev.malhotra@acme.com`, etc.)
- **Password**: `password123`
