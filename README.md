# System Monitor

A real-time system monitoring dashboard built with Python FastAPI and Angular 21, containerized with Docker.

## Live Demo

> Dashboard showing CPU, RAM, Disk, Network metrics and a live Task Manager.

---

## Tech Stack

**Frontend** — Angular 21, TypeScript, RxJS, HTML5 Canvas, nginx

**Backend** — Python 3.12, FastAPI, psutil, uvicorn

**DevOps** — Docker, Docker Compose, Docker Hub

---

## How It Works

```
Angular (Browser)
      ↓  HTTP REST every 2 seconds
FastAPI (Python)
      ↓  psutil library
Operating System
```

The Angular frontend polls the Python backend every 2 seconds.
The backend reads CPU, RAM, Disk and Network data from the OS using psutil.

---

## Features

- Real-time CPU, RAM and Disk usage with live gauge bars
- Network I/O — sent and received KB/s rates
- History chart showing last 30 samples drawn on HTML5 Canvas
- Task Manager showing top 10 processes by CPU usage
- Kill any process directly from the browser
- Export process list as CSV
- Light theme UI

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/metrics` | CPU, RAM, Disk, Network stats |
| GET | `/api/processes` | Top 10 processes by CPU |
| POST | `/api/kill/{pid}` | Kill a process by PID |

---

## Run with Docker

Make sure Docker Desktop is running, then:

```bash
git clone https://github.com/KanagalaSriHarshitha1515/system-monitor.git
cd system-monitor
docker-compose up --build
```

Open browser at `http://localhost`

---

## Run Locally

**Backend**
```bash
cd server
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend**
```bash
cd dashboard
npm install
ng serve
```

Open browser at `http://localhost:4200`

---

## Project Structure

```
system-monitor/
├── docker-compose.yml
├── server/
│   ├── Dockerfile
│   ├── main.py
│   └── requirements.txt
└── dashboard/
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        └── app/
            ├── app.ts
            ├── app.html
            ├── app.css
            ├── app.config.ts
            ├── app.routes.ts
            └── data.ts
```

---

## Docker Hub

```bash
docker pull sri291659/system-monitor-frontend
docker pull sri291659/system-monitor-backend
```

---

## Author

**Kanagala Sri Harshitha**
GitHub — [@KanagalaSriHarshitha1515](https://github.com/KanagalaSriHarshitha1515)
Docker Hub — [sri291659](https://hub.docker.com/u/sri291659)
