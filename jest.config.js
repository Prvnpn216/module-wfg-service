module.exports = {
    roots: ['<rootDir>/test',],
    testMatch: ['**/*.test.js',],
    moduleNameMapper: {
        '^aws-sdk$': '<rootDir>/test/__mocks__/aws-sdk.js',
        '^common-errors$': '<rootDir>/test/__mocks__/common-errors.js',
        '^fs-extra$': '<rootDir>/test/__mocks__/fs-extra.js',
        '^uuid$': '<rootDir>/test/__mocks__/uuid.js',
        '^@monotype/module-wfs-subsetter$': '<rootDir>/test/__mocks__/@monotype/module-wfs-subsetter.js',
    },
    collectCoverageFrom: [
        'src/lib/**/*.js',
        'src/modules/**/*.js',
        'lib/**/*.js',
        '!test/**',
    ],
    coverageDirectory: 'coverage',
};
