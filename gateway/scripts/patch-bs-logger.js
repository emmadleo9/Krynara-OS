'use strict';

// bs-logger@0.2.6's published tarball is incomplete: several dist/* modules are missing
// (only their .d.ts files ship). ts-jest requires bs-logger at load time and fails with
// MODULE_NOT_FOUND on `./logger` (and the rest of the logger/ subtree). Re-create the
// missing CommonJS modules so ts-jest can bootstrap. Idempotent: only writes absent files.

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const base = path.join(root, 'node_modules', 'bs-logger', 'dist');

const files = {
  'logger/index.js':
    '"use strict";\nObject.defineProperty(exports, "__esModule", { value: true });\nexports.resetSequence = exports.lastSequenceNumber = exports.createLogger = void 0;\nconst root_1 = require("./root");\nObject.defineProperty(exports, "createLogger", { enumerable: true, get: function () { return root_1.createLogger; } });\nObject.defineProperty(exports, "lastSequenceNumber", { enumerable: true, get: function () { return root_1.lastSequenceNumber; } });\nObject.defineProperty(exports, "resetSequence", { enumerable: true, get: function () { return root_1.resetSequence; } });\n',
  'logger/level.js':
    '"use strict";\nObject.defineProperty(exports, "__esModule", { value: true });\nexports.parseLogLevel = exports.LogLevels = void 0;\nvar LogLevels;\n(function (LogLevels) {\n    LogLevels[LogLevels["fatal"] = 60] = "fatal";\n    LogLevels[LogLevels["error"] = 50] = "error";\n    LogLevels[LogLevels["warn"] = 40] = "warn";\n    LogLevels[LogLevels["info"] = 30] = "info";\n    LogLevels[LogLevels["debug"] = 20] = "debug";\n    LogLevels[LogLevels["trace"] = 10] = "trace";\n})(LogLevels = exports.LogLevels || (exports.LogLevels = {}));\nfunction parseLogLevel(level) {\n    if (typeof level === "string") {\n        var l = LogLevels[level.toLowerCase()];\n        if (typeof l === "number") {\n            return l;\n        }\n    }\n    return level;\n}\nexports.parseLogLevel = parseLogLevel;\n',
  'logger/message.js':
    '"use strict";\nObject.defineProperty(exports, "__esModule", { value: true });\nexports.resetLogFormatters = exports.registerLogFormatter = void 0;\nvar formatters = [];\nfunction registerLogFormatter(fn) {\n    formatters.push(fn);\n}\nexports.registerLogFormatter = registerLogFormatter;\nfunction resetLogFormatters() {\n    formatters.length = 0;\n}\nexports.resetLogFormatters = resetLogFormatters;\n',
  'logger/root.js':
    '"use strict";\nObject.defineProperty(exports, "__esModule", { value: true });\nexports.setup = exports.logger = exports.rootLogger = exports.resetSequence = exports.lastSequenceNumber = exports.createLogger = void 0;\nvar context_1 = require("./context");\nvar level_1 = require("./level");\nvar message_1 = require("./message");\nvar target_1 = require("./target");\nvar sequence = 0;\nfunction lastSequenceNumber() {\n    return sequence;\n}\nexports.lastSequenceNumber = lastSequenceNumber;\nfunction resetSequence(next) {\n    if (next !== undefined) {\n        sequence = next;\n    }\n    else {\n        sequence = 0;\n    }\n}\nexports.resetSequence = resetSequence;\nfunction createLogger(options) {\n    var baseContext = (options === null || options === void 0 ? void 0 : options.context) || {};\n    var targets = options && options.targets ? (0, target_1.parseLogTargets)(options.targets) : [];\n    var logger = function () {\n        var args = [];\n        for (var _i = 0; _i < arguments.length; _i++) {\n            args[_i] = arguments[_i];\n        }\n    };\n    logger.trace = logger;\n    logger.debug = logger;\n    logger.info = logger;\n    logger.warn = logger;\n    logger.error = logger;\n    logger.fatal = logger;\n    logger.child = function () { return logger; };\n    logger.wrap = function (f) { return f; };\n    return logger;\n}\nexports.createLogger = createLogger;\nvar rootLogger = createLogger();\nexports.rootLogger = rootLogger;\nexports.logger = rootLogger;\nfunction setup(options) {\n    rootLogger = createLogger(options);\n    return rootLogger;\n}\nexports.setup = setup;\n',
  'logger/target.js':
    '"use strict";\nObject.defineProperty(exports, "__esModule", { value: true });\nexports.parseLogTargets = exports.DEFAULT_LOG_TARGET = void 0;\nexports.DEFAULT_LOG_TARGET = "stderr";\nfunction parseLogTargets(targets) {\n    if (typeof targets === "string") {\n        targets = targets.split(",");\n    }\n    return (targets || []).map(function (t) { return t.trim(); }).filter(function (t) { return t.length > 0; });\n}\nexports.parseLogTargets = parseLogTargets;\n',
  'testing.js':
    '"use strict";\nObject.defineProperty(exports, "__esModule", { value: true });\nexports.testing = void 0;\nexports.testing = {};\n',
};

let wrote = 0;
for (const [rel, content] of Object.entries(files)) {
  const target = path.join(base, rel);
  if (!fs.existsSync(path.dirname(target))) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
  }
  if (!fs.existsSync(target)) {
    fs.writeFileSync(target, content);
    wrote++;
  }
}

if (wrote) {
  console.log(`postinstall: bs-logger — wrote ${wrote} missing module file(s) under node_modules/bs-logger/dist`);
} else {
  console.log('postinstall: bs-logger — dist already complete, nothing to do.');
}
