// storage-stats route – returns real disk usage for the OS folder and the public-socialhub folder
// Used by Settings & Diagnostics to display accurate storage numbers.

const fs = require('node:fs');
const path = require('node:path');
const { promisify } = require('node:util');
const si = require('systeminformation');

const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);

// Directories that are build/dependency output and should never be scanned for "used storage".
const SKIP_DIRS = new Set(['node_modules', '.git', 'target', 'build', 'dist', '.next', 'out', '.turbo']);

async function getFolderSize(folderPath, skipNames = new Set()) {
  let total = 0;
  let entries;
  try {
    entries = await readdir(folderPath, { withFileTypes: true });
  } catch (_) {
    return 0;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name) || skipNames.has(entry.name)) continue;
    const full = path.join(folderPath, entry.name);
    if (entry.isDirectory()) {
      total += await getFolderSize(full, skipNames);
    } else if (entry.isFile()) {
      try {
        const st = await stat(full);
        total += st.size;
      } catch (_) {}
    }
  }
  return total;
}

function formatGB(bytes) {
  return (bytes / (1024 ** 3)).toFixed(2);
}

module.exports.register = function (app) {
  app.get('/api/storage-stats', async (req, res) => {
    try {
      const osFolder = path.resolve('d:/Krynara-OS');
      const dataFolder = path.resolve('d:/Krynara-OS/public-socialhub');
      const dataSkip = new Set([path.basename(dataFolder)]);

      // osSize excludes the data subfolder so usedBytes isn't double-counted.
      const [osSize, dataSize] = await Promise.all([
        getFolderSize(osFolder, dataSkip),
        getFolderSize(dataFolder),
      ]);
      const total = osSize + dataSize;

      // Real free disk space via systeminformation (fsSize returns bytes).
      let freeBytes = 0;
      try {
        const fsSize = await si.fsSize();
        const drive = fsSize.find((f) => osFolder.startsWith(f.fs) || f.fs === osFolder.slice(0, 2));
        freeBytes = drive ? Number(drive.size - drive.used) : 0;
      } catch (_) {
        freeBytes = 0;
      }

      res.json({
        usedBytes: total,
        usedGB: formatGB(total),
        osBytes: osSize,
        osGB: formatGB(osSize),
        dataBytes: dataSize,
        dataGB: formatGB(dataSize),
        freeBytes,
        freeGB: formatGB(freeBytes),
      });
    } catch (err) {
      console.error('storage-stats error:', err);
      res.status(500).json({ error: 'Unable to compute storage stats' });
    }
  });
};
