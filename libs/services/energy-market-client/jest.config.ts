export default {
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.spec.ts', '!src/**/index.ts'],
  coverageDirectory: '../../../coverage/libs/energy-market-client',
  coverageReporters: ['lcov', 'text'],
  displayName: 'energy-market-client',
  moduleFileExtensions: ['ts', 'js', 'html'],
  passWithNoTests: true,
  preset: '../../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
};
