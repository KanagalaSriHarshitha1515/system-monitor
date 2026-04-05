export interface Metrics {
  cpu: number;
  ram: number;
  disk: number;
  net_sent: number;
  net_recv: number;
}

export interface Process {
  pid: number;
  name: string;
  cpu_percent: number;
  memory_mb: number;
  status?: string;
}