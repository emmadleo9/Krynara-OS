import { useCallback, useEffect, useState } from 'react';
import { HudFrame } from '@/components/hud';
import './cursor.css';

type CursorShape = 'arrow' | 'cross' | 'pen' | 'ibeam' | 'ew' | 'ns' | 'dup';
type CursorTheme = 'cyan' | 'matrix' | 'amber' | 'multi' | 'monochrome';

type CursorCustomization = {
  enabled: boolean;
  shape: CursorShape;
  theme: CursorTheme;
  size: number;
  speed: number;
  trail: boolean;
  glow: boolean;
  showLabels: boolean;
  color: string;
};

const DEFAULT_CURSOR: CursorCustomization = {
  enabled: true,
  shape: 'arrow',
  theme: 'cyan',
  size: 28,
  speed: 2,
  trail: true,
  glow: true,
  showLabels: false,
  color: '#8af8ff',
};

function loadCursorConfig(): CursorCustomization {
  try {
    const raw = localStorage.getItem('krynara_cursor_customization');
    if (raw) return { ...DEFAULT_CURSOR, ...JSON.parse(raw) };
  } catch { }
  return DEFAULT_CURSOR;
}

export function CursorCustomization() {
  const [config, setConfig] = useState<CursorCustomization>(() => loadCursorConfig());

  useEffect(() => {
    localStorage.setItem('krynara_cursor_customization', JSON.stringify(config));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('krynara:cursor:config-change', { detail: config }));
    }
  }, [config]);

  const update = useCallback((patch: Partial<CursorCustomization>) => {
    setConfig((current) => ({ ...current, ...patch }));
  }, []);

  const shapes: Array<{ value: CursorShape; label: string }> = [
    { value: 'arrow', label: 'ARROW' },
    { value: 'cross', label: 'CROSSHAIR' },
    { value: 'pen', label: 'PEN' },
    { value: 'ibeam', label: 'I-BEAM' },
    { value: 'ew', label: 'E-W RESIZE' },
    { value: 'ns', label: 'N-S RESIZE' },
    { value: 'dup', label: 'DUPLICATE' },
  ];

  const themes: Array<{ value: CursorTheme; label: string }> = [
    { value: 'cyan', label: 'CYAN' },
    { value: 'matrix', label: 'MATRIX GREEN' },
    { value: 'amber', label: 'AMBER' },
    { value: 'multi', label: 'MULTICOLOR' },
    { value: 'monochrome', label: 'MONOCHROME' },
  ];

  return (
    <HudFrame title="CURSOR CUSTOMIZATION // FULL CONTROL">
      <p className="credential-notice">
        Customize your cursor appearance and behavior. All settings persist in local storage and apply immediately.
      </p>

      <div className="cursor-settings-grid">
        <div className="cursor-control-box">
          <div className="cursor-control-head">ENABLED</div>
          <button
            type="button"
            className={`cursor-btn${config.enabled ? ' active' : ''}`}
            onClick={() => update({ enabled: !config.enabled })}
          >
            {config.enabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="cursor-control-box">
          <div className="cursor-control-head">SHAPE</div>
          <div className="cursor-shape-group">
            {shapes.map((s) => (
              <button
                type="button"
                key={s.value}
                className={`cursor-shape-btn${config.shape === s.value ? ' active' : ''}`}
                onClick={() => update({ shape: s.value })}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cursor-control-box">
          <div className="cursor-control-head">THEME</div>
          <div className="cursor-theme-group">
            {themes.map((t) => (
              <button
                type="button"
                key={t.value}
                className={`cursor-theme-btn${config.theme === t.value ? ' active' : ''}`}
                onClick={() => update({ theme: t.value })}
                style={{ borderColor: t.value === 'cyan' ? '#8af8ff' : t.value === 'amber' ? '#ffc857' : t.value === 'matrix' ? '#00ff9c' : 'var(--krynara-border)' }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cursor-control-box">
          <div className="cursor-control-head">COLOR</div>
          <input
            type="color"
            value={config.color}
            onChange={(e) => update({ color: e.target.value })}
            className="cursor-color-input"
          />
        </div>

        <div className="cursor-control-box">
          <div className="cursor-control-head">SIZE</div>
          <div className="cursor-slider-row">
            <input
              type="range"
              min="16"
              max="64"
              step="4"
              value={config.size}
              onChange={(e) => update({ size: Number(e.target.value) })}
            />
            <span>{config.size}px</span>
          </div>
        </div>

        <div className="cursor-control-box">
          <div className="cursor-control-head">SPEED</div>
          <div className="cursor-slider-row">
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={config.speed}
              onChange={(e) => update({ speed: Number(e.target.value) })}
            />
            <span>{config.speed}x</span>
          </div>
        </div>

        <div className="cursor-control-box">
          <div className="cursor-control-head">TRAIL</div>
          <button
            type="button"
            className={`cursor-btn${config.trail ? ' active' : ''}`}
            onClick={() => update({ trail: !config.trail })}
          >
            {config.trail ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="cursor-control-box">
          <div className="cursor-control-head">GLOW</div>
          <button
            type="button"
            className={`cursor-btn${config.glow ? ' active' : ''}`}
            onClick={() => update({ glow: !config.glow })}
          >
            {config.glow ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="cursor-control-box">
          <div className="cursor-control-head">SHOW LABELS</div>
          <button
            type="button"
            className={`cursor-btn${config.showLabels ? ' active' : ''}`}
            onClick={() => update({ showLabels: !config.showLabels })}
          >
            {config.showLabels ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="cursor-control-box cursor-reset-box">
          <button
            type="button"
            className="cursor-reset-btn"
            onClick={() => setConfig(DEFAULT_CURSOR)}
          >
            RESET TO DEFAULTS
          </button>
        </div>
      </div>
    </HudFrame>
  );
}
