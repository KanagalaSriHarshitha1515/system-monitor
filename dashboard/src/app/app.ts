import { Component, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { Metrics, Process } from './data';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;

  private API = 'http://localhost:8000';
  private sub!: Subscription;
  private ctx!: CanvasRenderingContext2D;

  metrics: Metrics = { cpu: 0, ram: 0, disk: 0, net_sent: 0, net_recv: 0 };
  processes: Process[] = [];
  toast = '';
  toastType = '';
  killing: number | null = null;
  connected = false;
  now = new Date();

  Math = Math;

  private history: { cpu: number[]; ram: number[]; disk: number[]; times: string[] } = {
    cpu: [], ram: [], disk: [], times: []
  };

  private prevSent = 0;
  private prevRecv = 0;
  netSentRate = 0;
  netRecvRate = 0;

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    setInterval(() => { this.now = new Date(); this.cdr.markForCheck(); }, 1000);
    this.startPolling();
  }

  ngAfterViewInit() {
    if (this.chartCanvas) {
      this.ctx = this.chartCanvas.nativeElement.getContext('2d')!;
    }
  }

  ngOnDestroy() { this.sub?.unsubscribe(); }

  startPolling() {
    this.fetchAll();
    this.sub = interval(2000).subscribe(() => this.fetchAll());
  }

  fetchAll() {
    this.http.get<Metrics>(`${this.API}/api/metrics`).subscribe({
      next: (m) => {
        this.connected = true;
        this.netSentRate = Math.max(0, m.net_sent - this.prevSent);
        this.netRecvRate = Math.max(0, m.net_recv - this.prevRecv);
        this.prevSent = m.net_sent;
        this.prevRecv = m.net_recv;
        this.metrics = m;

        const t = new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        this.history.cpu.push(m.cpu);
        this.history.ram.push(m.ram);
        this.history.disk.push(m.disk);
        this.history.times.push(t);
        if (this.history.cpu.length > 30) {
          this.history.cpu.shift();
          this.history.ram.shift();
          this.history.disk.shift();
          this.history.times.shift();
        }

        this.cdr.markForCheck();
        setTimeout(() => this.drawChart(), 0);
      },
      error: () => { this.connected = false; this.cdr.markForCheck(); }
    });

    this.http.get<Process[]>(`${this.API}/api/processes`).subscribe({
      next: (p) => { this.processes = p; this.cdr.markForCheck(); },
      error: () => {}
    });
  }

  drawChart() {
    if (!this.ctx || !this.chartCanvas) return;
    const canvas = this.chartCanvas.nativeElement;
    const w = canvas.width = canvas.offsetWidth;
    const h = canvas.height = canvas.offsetHeight;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    const pad = { top: 16, right: 16, bottom: 36, left: 48 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;
    const n = this.history.cpu.length;
    if (n < 2) return;

    // Y axis grid + labels
    ctx.font = '11px "Share Tech Mono", monospace';
    for (let i = 0; i <= 5; i++) {
      const val = i * 20;
      const y = pad.top + ch - (val / 100) * ch;
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
      ctx.fillStyle = '#8b949e';
      ctx.fillText(String(val), 4, y + 4);
    }

    // X axis time labels (show ~6 evenly spaced)
    const labelCount = Math.min(6, n);
    const step = Math.floor(n / labelCount);
    ctx.fillStyle = '#8b949e';
    ctx.font = '10px "Share Tech Mono", monospace';
    for (let i = 0; i < n; i += step) {
      const x = pad.left + (i / (n - 1)) * cw;
      ctx.fillText(this.history.times[i] || '', x - 20, h - 6);
    }

    // Draw a line with gradient fill
    const drawLine = (data: number[], color: string, alpha: number) => {
      const xStep = cw / (n - 1);
      ctx.beginPath();
      data.forEach((v, i) => {
        const x = pad.left + i * xStep;
        const y = pad.top + ch - (v / 100) * ch;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw dots at data points
      data.forEach((v, i) => {
        const x = pad.left + i * xStep;
        const y = pad.top + ch - (v / 100) * ch;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });

      // Gradient fill
      const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
      grad.addColorStop(0, color.replace(')', `, ${alpha})`).replace('rgb', 'rgba'));
      grad.addColorStop(1, color.replace(')', ', 0)').replace('rgb', 'rgba'));
      ctx.beginPath();
      data.forEach((v, i) => {
        const x = pad.left + i * xStep;
        const y = pad.top + ch - (v / 100) * ch;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.lineTo(pad.left + (n - 1) * xStep, pad.top + ch);
      ctx.lineTo(pad.left, pad.top + ch);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    };

    drawLine(this.history.cpu,  'rgb(249,115,22)',  0.25);
    drawLine(this.history.ram,  'rgb(34,197,94)',   0.2);
    drawLine(this.history.disk, 'rgb(6,182,212)',   0.15);
  }

  barColor(v: number): string {
    if (v >= 80) return '#f87171';
    if (v >= 60) return '#fbbf24';
    return '#22c55e';
  }

  fmtNet(kb: number): string {
    if (kb >= 1024) return (kb / 1024).toFixed(1) + ' MB/s';
    return kb.toFixed(1) + ' KB/s';
  }

  trackPid(_: number, p: Process) { return p.pid; }

  killProcess(pid: number) {
    this.killing = pid;
    this.http.post(`${this.API}/api/kill/${pid}`, {}).subscribe({
      next: () => {
        this.showToast('Process terminated', 'success');
        this.killing = null;
        this.fetchAll();
      },
      error: (e: { error?: { detail?: string } }) => {
        this.showToast(e.error?.detail || 'Kill failed', 'error');
        this.killing = null;
      }
    });
  }

  showToast(msg: string, type: string) {
    this.toast = msg; this.toastType = type;
    this.cdr.markForCheck();
    setTimeout(() => { this.toast = ''; this.cdr.markForCheck(); }, 3000);
  }

  exportCsv() {
    const rows = [['PID', 'Name', 'CPU%', 'RAM MB']];
    this.processes.forEach(p => rows.push([String(p.pid), p.name, p.cpu_percent.toFixed(1), p.memory_mb.toFixed(1)]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'processes.csv';
    a.click();
  }
}