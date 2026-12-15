# Task Manager (MERN Stack)

A full-stack task management web application for creating, updating, and tracking tasks.

## Live Demo
- **App:** [https://YOUR-VERCEL-LINK.vercel.app](https://goldastephe-task-manager.vercel.app/)

## Demo Login
- Email: demo@taskmanager.com
- Password: Demo@123

(You can also click "Create account" to register your own.)

## Features
- User authentication and authorization (JWT, bcrypt). Each user sees only their own tasks
- Create, read, update, and delete tasks
- Task status (To do, In progress, Done), priority, due date, and filters
- Real-time updates across tabs and devices using Socket.IO (WebSockets)
- Responsive design for desktop and mobile

## Tech Stack
React (Vite), Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt, Socket.IO

## Run Locally
1. Clone the repo
2. Backend: `cd backend`, `npm install`, create `.env` with PORT, MONGO_URI, JWT_SECRET, then `npm run dev`
3. Frontend: `cd frontend`, `npm install`, `npm run dev`

## What I Learned
Full-stack application structure, REST API integration, authentication and authorization, and real-time data handling.

# Author
Golda Stephe G S · ECE, St. Joseph's Institute of Technology
