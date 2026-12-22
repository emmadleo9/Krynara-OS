const pkg = require('./package.json');
const jestConfig = pkg.jest || {};
// rootDir must be the gateway root so jest-resolve can find `ts-jest` in node_modules.
const mm = (jestConfig.moduleNameMapper || {});
const fixedMM = {};
for (const [k, v] of Object.entries(mm)) {
  fixedMM[k] = String(v).replace('<rootDir>/../test/', '<rootDir>/test/');
}
module.exports = {
  ...jestConfig,
  rootDir: '.',
  moduleNameMapper: fixedMM,
  transform: {
    '^.+\\.(t|j)s$': ['ts-jest', (jestConfig.transform && jestConfig.transform['^.+\\.(t|j)s$']) ? jestConfig.transform['^.+\\.(t|j)s$'][1] : {}],
  },
};
