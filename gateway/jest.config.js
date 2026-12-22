const pkg = require('./package.json');
const jestConfig = pkg.jest || {};
const transformKey = Object.keys(jestConfig.transform || {}).find((k) => k.includes('t|j'));
const tsJestOpts = (jestConfig.transform && jestConfig.transform[transformKey]) ? jestConfig.transform[transformKey][1] : {};

module.exports = {
  ...jestConfig,
  rootDir: 'src',
  transform: {
    [transformKey]: [require.resolve('ts-jest'), tsJestOpts],
  },
};
