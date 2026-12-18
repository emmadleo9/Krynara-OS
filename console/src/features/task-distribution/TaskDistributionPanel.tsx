import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HudFrame } from '@/components/hud';
import './task-distribution.css';

type WorkerStatus = { enabled: boolean; connectedWorkers: number };
type TaskResult = { index: number; number: number; isPrime: boolean };
type HostMessage =
  | { type: 'status'; connectedWorkers: number }
  | { type: 'task-started'; taskId: string; itemCount: number; workerCount: number }
  | { type: 'task-progress'; taskId: string; result: TaskResult }
  | { type: 'task-complete'; taskId: string; results: TaskResult[] }
  | { type: 'task-error'; error: string }
  | { type: 'error'; error: string };

export function TaskDistributionPanel() {
  const socketRef = useRef<WebSocket | null>(null);
  const [connection, setConnection] = useState('CONNECTING');
  const [workerStatus, setWorkerStatus] = useState<WorkerStatus>({ enabled: false, connectedWorkers: 0 });
  const [results, setResults] = useState<TaskResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    let reconnectTimer = 0;
    const connect = () => {
      if (!active) return;
      const url = new URL('/ws/task-distribution?role=host', window.location.href);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      const socket = new WebSocket(url);
      socketRef.current = socket;
      socket.addEventListener('open', () => {
        if (active) {
          setConnection('CONNECTED');
          setMessage('');
        }
      });
      socket.addEventListener('message', (event) => {
        let incoming: HostMessage;
        try {
          incoming = JSON.parse(String(event.data)) as HostMessage;
        } catch {
          setMessage('Received an invalid message from the gateway.');
          return;
        }
        if (incoming.type === 'task-progress') {
          setResults((current) => [...current.filter((result) => result.index !== incoming.result.index), incoming.result]
            .sort((left, right) => left.index - right.index));
        } else if (incoming.type === 'task-complete') {
          setResults(incoming.results);
          setBusy(false);
          setMessage(`Task complete: received ${incoming.results.length} results.`);
        } else if (incoming.type === 'task-started') {
          setMessage(`Distributing ${incoming.itemCount} numbers to ${incoming.workerCount} worker(s)…`);
        } else if (incoming.type === 'task-error' || incoming.type === 'error') {
          setBusy(false);
          setMessage(incoming.error);
        }
      });
      socket.addEventListener('close', () => {
        if (!active) return;
        setConnection('DISCONNECTED — RECONNECTING');
        setBusy(false);
        reconnectTimer = window.setTimeout(connect, 2000);
      });
      socket.addEventListener('error', () => {
        if (active) setMessage('Could not connect to the Task Distribution gateway.');
      });
    };
    const refreshStatus = async () => {
      try {
        const response = await fetch('/api/task-distribution/status');
        const data = await response.json() as WorkerStatus & { error?: string };
        if (!response.ok) throw new Error(data.error ?? `Status request failed (HTTP ${response.status}).`);
        if (active) setWorkerStatus(data);
      } catch (reason) {
        if (active) setMessage(reason instanceof Error ? reason.message : String(reason));
      }
    };

    connect();
    void refreshStatus();
    const statusTimer = window.setInterval(() => void refreshStatus(), 2000);
    return () => {
      active = false;
      window.clearTimeout(reconnectTimer);
      window.clearInterval(statusTimer);
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, []);

  const runTestTask = () => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN || busy) return;
    setResults([]);
    setBusy(true);
    setMessage('Sending test task…');
    socket.send(JSON.stringify({ type: 'run-task', numbers: Array.from({ length: 10 }, (_, index) => index + 1) }));
  };

  return (
    <div className="task-distribution-page">
      <HudFrame title="TASK DISTRIBUTION // HOST">
        <p className="task-distribution-status">SERVICE: <strong>{workerStatus.enabled ? 'RUNNING' : 'STOPPED'}</strong></p>
        <p className="task-distribution-status">HOST CONNECTION: <strong>{connection}</strong></p>
        <p className="task-distribution-status">CONNECTED WORKERS: <strong>{workerStatus.connectedWorkers}</strong></p>
        <button
          type="button"
          className="hud-button task-distribution-run"
          onClick={runTestTask}
          disabled={!workerStatus.enabled || workerStatus.connectedWorkers === 0 || connection !== 'CONNECTED' || busy}
        >
          {busy ? 'TASK RUNNING…' : 'RUN TEST TASK'}
        </button>
        <p className="task-distribution-copy">Test numbers 1–10 are assigned round-robin to connected worker browsers.</p>
        <p className="inline-status" role="status">{message || 'Waiting for a task.'}</p>
        {results.length > 0 && (
          <div className="task-distribution-results" aria-live="polite">
            {results.map((result) => (
              <div className="task-distribution-result" key={result.index}>
                {result.number}: {result.isPrime ? 'PRIME' : 'NOT PRIME'}
              </div>
            ))}
          </div>
        )}
        <p><Link className="hud-link" to="/task-distribution/worker">OPEN THIS DEVICE AS A WORKER →</Link></p>
      </HudFrame>
    </div>
  );
}
