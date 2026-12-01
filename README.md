# 🎓 PlaceMatrix AI – AI-Based Placement Management System

**An intelligent platform to simplify and modernize the campus placement process.**

PlaceMatrix AI is a web-based placement management system designed to connect students, recruiters, and placement administrators on a single platform. It uses AI-based tools to help students prepare for placements, discover relevant job opportunities, and analyze their skills, while providing recruiters and administrators with tools to manage placement activities efficiently.

---

## 🚀 Key Features

### 👨‍🎓 1. Student Portal

* **AI Job Recommendations:** Discover job opportunities based on skills, interests, and profile information.
* **Skill Gap Analyzer:** Identify missing skills and areas for improvement based on career goals.
* **ATS Resume Scorer:** Evaluate resumes and get suggestions to improve their quality.
* **Placement Drives:** Explore available campus placement opportunities.
* **My Applications:** Track applied jobs and application statuses.
* **Profile & Skills:** Manage personal details, academic information, technical skills, and career preferences.

### 🏢 2. Recruiter Portal

* **Placement Drive Management:** Create and manage job openings and placement drives.
* **Company Profiles:** Maintain company information and details.
* **Applicant Management:** View applicants and update their application statuses.
* **Campus Notices:** Share important recruitment-related announcements.

### 🛡️ 3. Admin Portal

* **Placement Analytics:** Monitor placement activities and important statistics.
* **Student Registry:** Manage student records and information.
* **Company Approvals:** Review and manage recruiter registrations.
* **Campus Notices:** Publish announcements and updates for students.

---

## 🧠 AI-Powered Capabilities

PlaceMatrix AI includes intelligent features to support students throughout their placement journey:

* Job matching and recommendation based on student profiles.
* Skill gap identification for targeted career preparation.
* Resume evaluation using ATS-style scoring.
* External job opportunity augmentation through optional integrations.

*Note: The current AI recommendation and evaluation engine includes rule-based logic. External LLM integration requires additional API configuration.*

---

## 🛠️ Technology Stack

| Component            | Technologies                                         |
| -------------------- | ---------------------------------------------------- |
| Frontend             | HTML, CSS, JavaScript                                |
| Backend              | Node.js, Express.js                                  |
| Database             | MongoDB                                              |
| ODM                  | Mongoose                                             |
| Authentication       | JWT (JSON Web Token)                                 |
| Password Security    | bcryptjs                                             |
| API Communication    | REST APIs                                            |
| AI Engine            | JavaScript-based recommendation and evaluation logic |
| External Integration | Axios, optional Google Custom Search and LLM API     |

---

## 📂 Project Structure

```text
PlaceMatrix-AI/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── adminController.js
│   ├── aiController.js
│   ├── authController.js
│   ├── companyController.js
│   ├── externalController.js
│   ├── jobController.js
│   └── studentController.js
│
├── middleware/
│   ├── authMiddleware.js
│   └── errorHandler.js
│
├── models/
│   ├── Application.js
│   ├── CompanyProfile.js
│   ├── JobDrive.js
│   ├── Notice.js
│   ├── StudentProfile.js
│   └── User.js
│
├── public/
│   ├── css/
│   ├── js/
│   └── index.html
│
├── routes/
│   ├── adminRoutes.js
│   ├── aiRoutes.js
│   ├── authRoutes.js
│   ├── companyRoutes.js
│   ├── externalRoutes.js
│   ├── jobRoutes.js
│   └── studentRoutes.js
│
├── services/
│   ├── aiEngine.js
│   ├── externalSearch.js
│   └── seedData.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```

---

## ⚙️ Installation & Setup

Follow these steps to run PlaceMatrix AI on your local machine.

### Prerequisites

Make sure you have installed:

* [Node.js](https://nodejs.org/)
* [Git](https://git-scm.com/)
* [MongoDB](https://www.mongodb.com/) (for persistent database storage)
* [Visual Studio Code](https://code.visualstudio.com/) (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/AkshitaBhatia/PlaceMatrix-AI.git
```

### Step 2: Navigate to the Project Directory

```bash
cd PlaceMatrix-AI
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the root directory.

Example configuration:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/placement_system
JWT_SECRET=replace_with_a_long_random_secret

ENABLE_REALTIME_JOBS=true
GOOGLE_CSE_API_KEY=your_google_cse_api_key
GOOGLE_CSE_CX=your_google_cse_cx

LLM_API_URL=https://your-llm-provider-endpoint
LLM_API_KEY=your_llm_api_key
```

Configure the database and optional external API credentials according to your setup.

**Important:** Never upload your `.env` file or real API credentials to GitHub.

### Step 5: Start the Application

```bash
npm run dev
```

Alternatively:

```bash
npm start
```

### Step 6: Open the Application

Visit:

```text
http://localhost:5000
```

---

## 🔐 Authentication & Security

* JWT-based authentication.
* Password hashing using bcryptjs.
* Role-based access for students, recruiters, and administrators.
* Protected API routes.
* Separate portal access according to user roles.

---

## 📌 Future Enhancements

The project can be further enhanced with:

* Advanced AI-powered career recommendations.
* Improved resume analysis and ATS compatibility checks.
* Automated interview preparation and mock interviews.
* Real-time placement notifications.
* Advanced placement analytics and reports.
* Email and notification integration.
* Cloud deployment and persistent database hosting.
* Enhanced recruiter-student communication.

---

## 🎯 Project Objective

The primary objective of PlaceMatrix AI is to make campus placements more organized, accessible, and efficient by bringing students, recruiters, and placement administrators together through a centralized digital platform.

It aims to reduce manual placement management work while helping students make better career decisions through intelligent tools and personalized insights.

---

## 👩‍💻 Development Team – Code Catalyst

| Team Member    |
| -------------- |
| Akshita Bhatia |
| Yasha          |
| Sristhi        |
| Aryan Sharma   |

---

## 📄 License

This project is developed for academic and educational purposes.

---

**PlaceMatrix AI – Empowering Students. Connecting Recruiters. Simplifying Placements.** 🚀
