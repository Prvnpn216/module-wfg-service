const path = require('path',);
const p = require('./../package.json',);

module.exports = {
    app: {
        name: 'service-web-font-generator-standalone-service',
        description: p.description,
    },
    api: {
        BASE_URI: '/webfont/',
    },
    awsConfig: {
        s3ForcePathStyle: true,
        region: 'us-east-1'
    },
    S3Details: {
        persistentBucketWebfontFolder: 'release_1.4.0',
        expires: 300000,
    },
    enableSwagger: true,
    supportedSourceFontTypes: {
        md5: 0,
        fontFile: 1,
        fontURL: 2,
    },
    supportedWebFontFormats: [
        'woff',
        'woff2',
        'eot',
        'otf',
        'ttf',
    ],
    noObfuscateFontsFormats: [
        'otf',
        'ttf',
    ],
    outDir: path.join(__dirname, '../out',),
    logger: {
        bunyan: {
            name: 'service-web-font-generator-standalone-service',
            type: 'rotating-file',
            level: 'error',
            path: `${process.env.LOG_DIR || '.'}/logs.log`,
            period: '5h',
            count: 3,
        },
    },
    swagger: {
        schemes: ['https', 'http',],
        defaultScheme: 'http',
    },
};
