const { spawn, execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const APP_TARGETS = {
  explorer: { executable: 'explorer.exe', args: [] },
  files: { executable: 'explorer.exe', args: [] },
  notepad: { executable: 'notepad.exe', args: [] },
  calculator: {
    executable: 'explorer.exe',
    args: ['shell:AppsFolder\\Microsoft.WindowsCalculator_8wekyb3d8bbwe!App'],
  },
  browser: { executable: 'explorer.exe', args: ['http://localhost:5173'] },
  terminal: { executable: 'wt.exe', args: [] },
  word: { executable: 'explorer.exe', args: ['ms-word:'] },
  excel: { executable: 'explorer.exe', args: ['ms-excel:'] },
  powerpoint: { executable: 'explorer.exe', args: ['ms-powerpoint:'] },
  outlook: { executable: 'explorer.exe', args: ['outlook:'] },
  whatsapp: { executable: 'explorer.exe', args: ['whatsapp:'] },
};

const CLOSE_TARGETS = {
  terminal: ['WindowsTerminal', 'WindowsTerminalPreview'],
  notepad: ['notepad'],
  word: ['WINWORD'],
  excel: ['EXCEL'],
  powerpoint: ['POWERPNT'],
  outlook: ['OUTLOOK'],
};

const MEDIA_KEYS = {
  'volume-up': { key: '0xAF', message: 'System volume increased.' },
  'volume-down': { key: '0xAE', message: 'System volume decreased.' },
  'volume-mute': { key: '0xAD', message: 'System mute toggled.' },
  'media-play-pause': { key: '0xB3', message: 'Media play/pause toggled.' },
  'media-next': { key: '0xB0', message: 'Skipped to the next media track.' },
  'media-previous': { key: '0xB1', message: 'Returned to the previous media track.' },
};

function allowedOrigin(origin) {
  const consolePort = Number(process.env.CONSOLE_PORT || 5173);
  return origin === `http://localhost:${consolePort}` || origin === `http://127.0.0.1:${consolePort}`;
}

function launchApp(target) {
  return new Promise((resolve, reject) => {
    const child = spawn(target.executable, target.args, {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.once('error', reject);
    child.once('spawn', () => {
      child.unref();
      resolve();
    });
  });
}

function sendMediaKey(key) {
  const script = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class KrynaraMediaKey {
  [DllImport("user32.dll")]
  public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extraInfo);
}
'@
[KrynaraMediaKey]::keybd_event(${key}, 0, 0, [UIntPtr]::Zero)
[KrynaraMediaKey]::keybd_event(${key}, 0, 2, [UIntPtr]::Zero)
`;

  return new Promise((resolve, reject) => {
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], {
      timeout: 5000,
      windowsHide: true,
    }, (error) => {
      if (error) return reject(error);
      resolve();
    });
  });
}

function runPowerShell(script, args = []) {
  return new Promise((resolve, reject) => {
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script, ...args], {
      timeout: 8000,
      windowsHide: true,
      maxBuffer: 1024 * 1024,
    }, (error, stdout) => {
      if (error) return reject(error);
      resolve(String(stdout).trim());
    });
  });
}

async function closeApp(target) {
  const processNames = CLOSE_TARGETS[target];
  if (!processNames) {
    throw new Error(`Closing ${target} is not supported because Krynara cannot safely identify its window.`);
  }
  const names = processNames.map((name) => `'${name}'`).join(', ');
  const script = `
$ErrorActionPreference = 'Stop'
$names = @(${names})
$closed = 0
foreach ($name in $names) {
  $processes = Get-Process -Name $name -ErrorAction SilentlyContinue
  foreach ($process in $processes) {
    if ($process.CloseMainWindow()) { $closed++ }
  }
}
if ($closed -eq 0) { throw 'No closable app window was found.' }
Write-Output $closed
`;
  await runPowerShell(script);
  return `Sent a graceful close request to ${target}.`;
}

async function setSystemVolume(value) {
  const numericVolume = /^(?:100|[1-9]?\d)$/.test(value) ? Number(value) / 100 : null;
  if (numericVolume === null && !['mute', 'unmute'].includes(value)) {
    throw new Error('Volume must be from 0 to 100, mute, or unmute.');
  }
  const volumeValue = numericVolume === null ? value : String(numericVolume);
  const script = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E"), ClassInterface(ClassInterfaceType.None)]
public class MMDeviceEnumeratorComObject {}
[ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("A95664D2-9614-4F35-A746-DE8DB63617E6")]
public interface IMMDeviceEnumerator {
  int EnumAudioEndpoints(int dataFlow, int stateMask, out IntPtr devices);
  int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice device);
}
[ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("D666063F-1587-4E43-81F1-B948E807363F")]
public interface IMMDevice {
  int Activate(ref Guid iid, int clsCtx, IntPtr activationParams, [MarshalAs(UnmanagedType.Interface)] out IAudioEndpointVolume endpoint);
}
[ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("5CDF2C82-841E-4546-9722-0CF74078229A")]
public interface IAudioEndpointVolume {
  int RegisterControlChangeNotify(IntPtr notify);
  int UnregisterControlChangeNotify(IntPtr notify);
  int GetChannelCount(out uint count);
  int SetMasterVolumeLevel(float level, ref Guid context);
  int SetMasterVolumeLevelScalar(float level, ref Guid context);
  int GetMasterVolumeLevel(out float level);
  int GetMasterVolumeLevelScalar(out float level);
  int SetChannelVolumeLevel(uint channel, float level, ref Guid context);
  int SetChannelVolumeLevelScalar(uint channel, float level, ref Guid context);
  int GetChannelVolumeLevel(uint channel, out float level);
  int GetChannelVolumeLevelScalar(uint channel, out float level);
  int SetMute([MarshalAs(UnmanagedType.Bool)] bool mute, ref Guid context);
  int GetMute(out bool mute);
  int GetVolumeStepInfo(out uint step, out uint stepCount);
  int VolumeStepUp(ref Guid context);
  int VolumeStepDown(ref Guid context);
  int QueryHardwareSupport(out uint hardwareSupportMask);
  int GetVolumeRange(out float volumeMin, out float volumeMax, out float volumeIncrement);
}
'@
$enumerator = [IMMDeviceEnumerator][Activator]::CreateInstance([type]'MMDeviceEnumeratorComObject')
$device = $null
$enumerator.GetDefaultAudioEndpoint(0, 1, [ref]$device) | Out-Null
$iid = [guid]'5CDF2C82-841E-4546-9722-0CF74078229A'
$endpoint = $null
$device.Activate([ref]$iid, 23, [IntPtr]::Zero, [ref]$endpoint) | Out-Null
$context = [guid]::Empty
if ('${volumeValue}' -eq 'mute') { $endpoint.SetMute($true, [ref]$context) | Out-Null }
elseif ('${volumeValue}' -eq 'unmute') { $endpoint.SetMute($false, [ref]$context) | Out-Null }
else { $endpoint.SetMasterVolumeLevelScalar([single]'${volumeValue}', [ref]$context) | Out-Null }
`;
  await runPowerShell(script);
  return numericVolume === null
    ? `System volume ${value === 'mute' ? 'muted' : 'unmuted'}.`
    : `System volume set to ${Math.round(numericVolume * 100)}%.`;
}

async function setWallpaper(target) {
  if (/[\u0000-\u001f\u007f]/.test(target) || !path.isAbsolute(target)
    || !['.jpg', '.jpeg', '.png', '.bmp'].includes(path.extname(target).toLowerCase())) {
    throw new Error('Wallpaper must be an absolute path to a JPG, PNG, or BMP image.');
  }
  const details = await fs.promises.stat(target);
  if (!details.isFile() || details.size === 0 || details.size > 20 * 1024 * 1024) {
    throw new Error('Wallpaper image must be an existing file no larger than 20 MB.');
  }
  const escapedPath = target.replace(/'/g, "''");
  const script = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class KrynaraWallpaper {
  [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool SystemParametersInfo(uint action, uint parameter, string value, uint flags);
}
'@
if (-not [KrynaraWallpaper]::SystemParametersInfo(20, 0, '${escapedPath}', 3)) {
  throw 'Windows rejected the wallpaper update.'
}
`;
  await runPowerShell(script);
  return 'Desktop wallpaper updated.';
}

module.exports = {
  register(app, dependencies = {}) {
    const platform = dependencies.platform || process.platform;
    const launch = dependencies.launchApp || launchApp;
    const setVolume = dependencies.setSystemVolume || setSystemVolume;
    app.post('/api/nova/os-action', async (req, res) => {
      if (!allowedOrigin(req.get('origin'))) {
        return res.status(403).json({ error: 'OS actions are only allowed from the local KRYNARA console.' });
      }

      const action = req.body?.action;
      if (typeof action !== 'string') {
        return res.status(400).json({ error: 'A supported OS action is required.' });
      }

      if (action === 'status') {
        return res.json({
          message: `System is running on ${platform} with ${Math.round(os.freemem() / 1024 ** 3)} GB of available memory.`,
        });
      }

      const supportedAction = action === 'volume:set'
        || action === 'wallpaper:set'
        || Object.keys(APP_TARGETS).some((target) => action === `open:${target}`)
        || Object.keys(CLOSE_TARGETS).some((target) => action === `close:${target}`)
        || (action.startsWith('media:') && Object.hasOwn(MEDIA_KEYS, action.slice(6)));
      if (!supportedAction) {
        return res.status(400).json({ error: 'That OS action is not on NOVA’s approved allowlist.' });
      }

      if (platform !== 'win32') {
        return res.status(501).json({ error: 'These desktop actions are currently supported only on Windows.' });
      }

      const appMatch = /^open:([a-z]+)$/.exec(action);
      if (appMatch && Object.hasOwn(APP_TARGETS, appMatch[1])) {
        try {
          let app = APP_TARGETS[appMatch[1]];
          if (appMatch[1] === 'browser' && typeof req.body?.target === 'string' && req.body.target.trim()) {
            const requested = req.body.target.trim();
            if (requested.length > 2000) {
              return res.status(400).json({ error: 'Browser destinations must be 2,000 characters or fewer.' });
            }
            let destination;
            try {
              const parsed = new URL(requested);
              if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
                return res.status(400).json({ error: 'Browser navigation accepts only safe HTTP(S) URLs or search text.' });
              }
              destination = parsed.href;
            } catch {
              destination = `https://www.google.com/search?q=${encodeURIComponent(requested.slice(0, 2000))}`;
            }
            app = { executable: 'explorer.exe', args: [destination] };
          }
          await launch(app);
          return res.json({ message: `Opened ${appMatch[1]}.` });
        } catch (error) {
          return res.status(502).json({ error: `Could not open ${appMatch[1]}: ${error.message}` });
        }
      }

      const closeMatch = /^close:([a-z]+)$/.exec(action);
      if (closeMatch) {
        try {
          return res.json({ message: await closeApp(closeMatch[1]) });
        } catch (error) {
          return res.status(400).json({ error: error.message });
        }
      }

      if (action === 'volume:set') {
        try {
          return res.json({ message: await setVolume(String(req.body?.value ?? '').toLowerCase()) });
        } catch (error) {
          return res.status(502).json({ error: `Could not set system volume: ${error.message}` });
        }
      }

      if (action === 'wallpaper:set') {
        if (typeof req.body?.target !== 'string' || req.body.target.length > 1024
          || /[\u0000-\u001f\u007f]/.test(req.body.target)) {
          return res.status(400).json({ error: 'A local wallpaper image path is required.' });
        }
        try {
          return res.json({ message: await setWallpaper(req.body.target) });
        } catch (error) {
          return res.status(400).json({ error: `Could not set wallpaper: ${error.message}` });
        }
      }

      const mediaMatch = /^media:([a-z-]+)$/.exec(action);
      if (mediaMatch && Object.hasOwn(MEDIA_KEYS, mediaMatch[1])) {
        try {
          const media = MEDIA_KEYS[mediaMatch[1]];
          await sendMediaKey(media.key);
          return res.json({ message: media.message });
        } catch (error) {
          return res.status(502).json({ error: `Could not send the media key: ${error.message}` });
        }
      }

      return res.status(400).json({ error: 'That OS action is not on NOVA’s approved allowlist.' });
    });
  },
  allowedOrigin,
  closeApp,
  setSystemVolume,
  setWallpaper,
};
