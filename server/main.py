from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import psutil

app = FastAPI()

# Enable CORS so Angular can talk to Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/metrics")
def get_metrics():
    return {
        "cpu": psutil.cpu_percent(interval=None),
        "ram": psutil.virtual_memory().percent,
        "disk": psutil.disk_usage('/').percent,
        "net_sent": round(psutil.net_io_counters().bytes_sent / 1024, 2),
        "net_recv": round(psutil.net_io_counters().bytes_recv / 1024, 2)
    }

@app.get("/api/processes")
def get_processes():
    processes = []
    for proc in psutil.process_iter(['pid', 'name', 'memory_info']):
        try:
            # interval=0 calculates change since last call
            cpu_usage = proc.cpu_percent(interval=0)
            pinfo = proc.info
            pinfo['cpu_percent'] = cpu_usage
            pinfo['memory_mb'] = pinfo['memory_info'].rss / (1024 * 1024)
            processes.append(pinfo)
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            pass
    return sorted(processes, key=lambda x: x['cpu_percent'], reverse=True)[:10]

@app.post("/api/kill/{pid}")
def kill_process(pid: int):
    try:
        psutil.Process(pid).terminate()
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=403, detail=str(e))