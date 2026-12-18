import { useEffect, useRef, useState } from 'react';
import { HudFrame } from '@/components/hud';
import './task-distribution.css';

type WorkerTask = { type: 'task'; taskId: string; index: number; number: number };
type WorkerMessage = WorkerTask | { type: 'status'; service: string } | { type: 'error'; error: string };

function isPrime(number: number) {
  if (number < 2) return false;
  for (let divisor = 2; divisor * divisor <= number; divisor += 1) {
    if (number % divisor === 0) return false;
  }
  return true;
}

export function TaskDistributionWorker() {
  const socketRef = useRef<WebSocket | null>(null);
  const [connection, setConnection] = useState('CONNECTING');
  const [lastTask, setLastTask] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let reconnectTimer = 0;
    const connect = () => {
      if (!active) return;
      const url = new URL('/ws/task-distribution?role=worker', window.location.href);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      const socket = new WebSocket(url);
      socketRef.current = socket;
      socket.addEventListener('open', () => {
        if (active) {
          setConnection('CONNECTED');
          setError('');
        }
      });
      socket.addEventListener('message', (event) => {
        let message: WorkerMessage;
        try {
          message = JSON.parse(String(event.data)) as WorkerMessage;
        } catch {
          setError('Received an invalid message from the gateway.');
          return;
        }
        if (message.type === 'task' && Number.isSafeInteger(message.number)) {
          const result = isPrime(message.number);
          socket.send(JSON.stringify({
            type: 'result',
            taskId: message.taskId,
            index: message.index,
            number: message.number,
            isPrime: result,
          }));
          setLastTask(`${message.number} is ${result ? 'prime' : 'not prime'}.`);
        } else if (message.type === 'error') {
          setError(message.error);
        }
      });
      socket.addEventListener('close', () => {
        if (!active) return;
        setConnection('DISCONNECTED — RECONNECTING');
        reconnectTimer = window.setTimeout(connect, 2000);
      });
      socket.addEventListener('error', () => {
        if (active) setError('Could not connect to the Task Distribution gateway.');
      });
    };

    connect();
    return () => {
      active = false;
      window.clearTimeout(reconnectTimer);
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, []);

  return (
    <div className="task-distribution-page">
      <HudFrame title="TASK DISTRIBUTION // WORKER">
        <p className="task-distribution-status">CONNECTION: <strong>{connection}</strong></p>
        <p className="task-distribution-copy">Keep this page open to receive small number checks from the host.</p>
        {lastTask && <p className="task-distribution-result" role="status">{lastTask}</p>}
        {error && <p className="inline-status" role="alert">{error}</p>}
      </HudFrame>
    </div>
  );
}
