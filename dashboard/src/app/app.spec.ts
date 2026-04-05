import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AppComponent } from './app';

// Mock HttpClient
const mockHttp = {
  get: vi.fn().mockReturnValue({ subscribe: vi.fn() }),
  post: vi.fn().mockReturnValue({ subscribe: vi.fn() }),
};

// Mock ChangeDetectorRef
const mockCdr = {
  detectChanges: vi.fn(),
};

describe('AppComponent', () => {
  let component: AppComponent;

  beforeEach(() => {
    vi.clearAllMocks();
    mockHttp.get.mockReturnValue({ subscribe: vi.fn() });
    mockHttp.post.mockReturnValue({ subscribe: vi.fn() });
    component = new AppComponent(mockHttp as any, mockCdr as any);
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialise metrics to zero', () => {
    expect(component.metrics.cpu).toBe(0);
    expect(component.metrics.ram).toBe(0);
    expect(component.metrics.disk).toBe(0);
    expect(component.metrics.net_sent).toBe(0);
    expect(component.metrics.net_recv).toBe(0);
  });

  it('should start with an empty process list', () => {
    expect(component.processList).toEqual([]);
  });

  it('should start with an empty history', () => {
    expect(component.history).toEqual([]);
  });

  it('should start with loading = true', () => {
    expect(component.loading).toBe(true);
  });

  it('should start with no toast message', () => {
    expect(component.toast).toBe('');
  });

  it('statusClass returns ok for value <= 55', () => {
    expect(component.statusClass(0)).toBe('ok');
    expect(component.statusClass(55)).toBe('ok');
  });

  it('statusClass returns warn for value between 55 and 80', () => {
    expect(component.statusClass(56)).toBe('warn');
    expect(component.statusClass(80)).toBe('warn');
  });

  it('statusClass returns crit for value > 80', () => {
    expect(component.statusClass(81)).toBe('crit');
    expect(component.statusClass(100)).toBe('crit');
  });

  it('barColor returns pink for critical values', () => {
    expect(component.barColor(90)).toBe('#e8a0b4');
  });

  it('barColor returns yellow for warning values', () => {
    expect(component.barColor(70)).toBe('#f9d784');
  });

  it('barColor returns blue for ok values', () => {
    expect(component.barColor(30)).toBe('#90b8f8');
  });

  it('fmtNet formats bytes correctly', () => {
    expect(component.fmtNet(512)).toBe('512.0 KB/s');
    expect(component.fmtNet(2048)).toBe('2.0 MB/s');
  });

  it('trackPid returns the pid', () => {
    const proc = { pid: 42, name: 'test', cpu_percent: 1, memory_mb: 64 };
    expect(component.trackPid(0, proc)).toBe(42);
  });
});