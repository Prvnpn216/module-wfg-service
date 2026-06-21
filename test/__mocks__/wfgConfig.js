const configValues = {
    'logger.bunyan.name': 'service-web-font-generator',
    'logger.bunyan.type': 'rotating-file',
    'logger.bunyan.path': './logs.log',
    'logger.bunyan.period': '5h',
    'logger.bunyan.count': 3,
    'api.BASE_URI': '/webfont/',
    enableSwagger: false,
    supportedWebFontFormats: ['woff', 'woff2', 'eot', 'otf', 'ttf',],
    supportedSourceFontTypes: { md5: 0, fontFile: 1, fontURL: 2, },
    S3Details: {
        persistentBucket: 'test-bucket',
        tempBucket: 'test-temp-bucket',
        persistentBucketWebfontFolder: 'release_1.4.0',
        expires: 300000,
    },
    awsConfig: {
        region: 'us-east-1',
    },
    'webfontmaster.fontDownloadBaseUri': 'https://wfm-test/font',
    'webfontmaster.healthApiUri': 'https://wfm-test/health',
    outDir: '/tmp/out',
    noObfuscateFontsFormats: ['otf', 'ttf',],
    'app.name': 'service-web-font-generator-standalone-service',
    'app.description': 'test',
    'swagger.serverURL': 'localhost:3000',
    'swagger.schemes': ['http',],
    'swagger.defaultScheme': 'http',
};

module.exports = {
    get: jest.fn((key,) => configValues[key],),
    setOptions: jest.fn(),
    reset: jest.fn(),
};
