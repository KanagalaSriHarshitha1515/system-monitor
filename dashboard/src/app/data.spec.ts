import { describe, it, expect } from 'vitest';
import { Metrics, ProcessInfo, HistoryPoint } from './data';

describe('Metrics interface', () => {
  it('should create a valid Metrics object', () => {
    const m: Metrics = { cpu: 45, ram: 60, disk: 30, net_sent: 1024, net_recv: 2048 };
    expect(m.cpu).toBe(45);
    expect(m.ram).toBe(60);
    expect(m.disk).toBe(30);
    expect(m.net_sent).toBe(1024);
    expect(m.net_recv).toBe(2048);
  });

  it('should allow zero values', () => {
    const m: Metrics = { cpu: 0, ram: 0, disk: 0, net_sent: 0, net_recv: 0 };
    expect(m.cpu).toBe(0);
  });

  it('should allow max values', () => {
    const m: Metrics = { cpu: 100, ram: 100, disk: 100, net_sent: 999999, net_recv: 999999 };
    expect(m.cpu).toBe(100);
  });
});

describe('ProcessInfo interface', () => {
  it('should create a valid ProcessInfo object', () => {
    const p: ProcessInfo = { pid: 1234, name: 'chrome.exe', cpu_percent: 12.5, memory_mb: 512.3 };
    expect(p.pid).toBe(1234);
    expect(p.name).toBe('chrome.exe');
    expect(p.cpu_percent).toBe(12.5);
    expect(p.memory_mb).toBe(512.3);
  });

  it('should handle system processes with pid 0', () => {
    const p: ProcessInfo = { pid: 0, name: 'System Idle', cpu_percent: 98, memory_mb: 0.1 };
    expect(p.pid).toBe(0);
  });
});

describe('HistoryPoint interface', () => {
  it('should create a valid HistoryPoint', () => {
    const h: HistoryPoint = { time: '12:34:56', cpu: 45, ram: 60, disk: 30 };
    expect(h.time).toBe('12:34:56');
    expect(h.cpu).toBe(45);
    expect(h.ram).toBe(60);
    expect(h.disk).toBe(30);
  });

  it('should handle midnight time format', () => {
    const h: HistoryPoint = { time: '00:00:00', cpu: 0, ram: 0, disk: 0 };
    expect(h.time).toBe('00:00:00');
  });
});