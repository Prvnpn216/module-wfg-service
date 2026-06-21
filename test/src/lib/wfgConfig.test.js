jest.unmock('../../../src/lib/wfgConfig',);
const wfgConfig = require('../../../src/lib/wfgConfig',);

describe('wfgConfig', () => {
    beforeEach(() => {
        wfgConfig.reset();
    },);

    test('loads static defaults', () => {
        expect(wfgConfig.get('api.BASE_URI',),).toBe('/webfont/',);
        expect(wfgConfig.get('logger.bunyan.period',),).toBe('5h',);
        expect(wfgConfig.get('logger.bunyan.count',),).toBe(3,);
    },);

    test('merges init options and derives logger path', () => {
        wfgConfig.setOptions({
            S3Details: {
                persistentBucket: 'prod-bucket',
                tempBucket: 'temp-bucket',
            },
            wfmBaseUrl: 'https://wfm.example.com',
            awsConfig: {
                endpoint: 'http://localstack:4566',
            },
            logging: {
                logDir: '/var/log/wfg',
                period: '1d',
                count: '10',
            },
        },);
        expect(wfgConfig.get('S3Details.persistentBucket',),).toBe('prod-bucket',);
        expect(wfgConfig.get('webfontmaster.fontDownloadBaseUri',),)
            .toBe('https://wfm.example.com/font',);
        expect(wfgConfig.get('logger.bunyan.path',),).toBe('/var/log/wfg/logs.log',);
        expect(wfgConfig.get('logger.bunyan.period',),).toBe('1d',);
        expect(wfgConfig.get('logger.bunyan.count',),).toBe(10,);
    },);

    test('uses default logDir when logging omitted', () => {
        wfgConfig.setOptions({
            wfmBaseUrl: 'https://wfm.example.com',
        },);
        expect(wfgConfig.get('logger.bunyan.path',),).toBe('./logs.log',);
    },);

    test('merges outDir when provided in init options', () => {
        wfgConfig.setOptions({
            wfmBaseUrl: 'https://wfm.example.com',
            outDir: '/tmp/wfg',
        },);
        expect(wfgConfig.get('outDir',),).toBe('/tmp/wfg',);
    },);
},);
