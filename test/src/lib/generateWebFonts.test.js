jest.mock('../../../src/modules/wfgenerator', () => {
    const mockGenerate = jest.fn().mockResolvedValue([{
        url: 'https://example.com/font.woff',
        size: 100,
        error: null,
        webFont: { fontFormat: 'woff', },
    },],);
    return jest.fn().mockImplementation(() => ({
        generate: mockGenerate,
    }),);
},);

jest.unmock('../../../src/lib/wfgConfig',);
jest.unmock('../../../lib/index.js',);

const commonErrors = require('common-errors',);
const WebFontGenerator = require('../../../src/modules/wfgenerator',);
const errors = require('../../../src/lib/core/errors',);
const { initWfg, generateWebFonts, _resetForTests, } = require('../../../lib/index',);
const wfgConfig = require('../../../src/lib/wfgConfig',);

const validInitOptions = {
    S3Details: {
        persistentBucket: 'bucket',
        tempBucket: 'temp',
    },
    wfmBaseUrl: 'https://wfm.example.com',
};

describe('generateWebFonts package API', () => {
    beforeEach(() => {
        _resetForTests();
        jest.clearAllMocks();
    },);

    test('generateWebFonts throws if initWfg was not called', () => {
        expect(() => generateWebFonts({ sourceType: 'md5', },),)
            .toThrow('Call initWfg(options) before generateWebFonts',);
    },);

    test('initWfg validates required options', () => {
        expect(() => initWfg({},),).toThrow('initWfg missing required option(s)',);
    },);

    test('initWfg accepts valid options', () => {
        initWfg({
            ...validInitOptions,
            logging: {
                logDir: '/logs',
                period: '1d',
                count: 5,
            },
        },);
        expect(wfgConfig.get('S3Details.persistentBucket',),).toBe('bucket',);
        expect(wfgConfig.get('logger.bunyan.period',),).toBe('1d',);
        expect(wfgConfig.get('logger.bunyan.count',),).toBe(5,);
    },);

    test('initWfg succeeds without awsConfig', () => {
        expect(() => initWfg(validInitOptions,),).not.toThrow();
    },);

    test('initWfg does not overwrite process.env.ROOTDIR', () => {
        const previousRootDir = process.env.ROOTDIR;
        process.env.ROOTDIR = '/app/root';
        try {
            initWfg(validInitOptions,);
            expect(process.env.ROOTDIR,).toBe('/app/root',);
        } finally {
            if (previousRootDir === undefined) {
                delete process.env.ROOTDIR;
            } else {
                process.env.ROOTDIR = previousRootDir;
            }
        }
    },);

    test('generateWebFonts accepts flat params with sourceType outside body', async () => {
        initWfg(validInitOptions,);
        const results = await generateWebFonts({
            sourceType: 'md5',
            md5: '1937982c863280980aab37c09b5cd917',
            fontFormats: ['woff2', 'woff',],
            includeOpenType: true,
            lineHeightAdjustment: false,
        },);
        expect(results,).toEqual([{
            statusCode: 200,
            url: 'https://example.com/font.woff',
            errorMessage: '',
            fontFormat: 'woff',
            webFontSize: 100,
        },],);
    },);

    test('uses validateLite not full Joi — invalid md5 format still reaches generator', async () => {
        initWfg(validInitOptions,);
        const results = await generateWebFonts({
            sourceType: 'md5',
            md5: 'too-short',
            fontFormats: ['woff',],
        },);
        expect(WebFontGenerator,).toHaveBeenCalled();
        expect(results,).toEqual([{
            statusCode: 200,
            url: 'https://example.com/font.woff',
            errorMessage: '',
            fontFormat: 'woff',
            webFontSize: 100,
        },],);
    },);

    test('throws ERR_INVALID_ARGS via validateLite when fontFormats is missing', async () => {
        initWfg(validInitOptions,);
        await expect(generateWebFonts({
            sourceType: 'md5',
            md5: '1937982c863280980aab37c09b5cd917',
        },),).rejects.toMatchObject({
            message: errors.ERR_INVALID_ARGS,
        },);
        expect(WebFontGenerator,).not.toHaveBeenCalled();
    },);

    test('maps ERR_OUTDIR_NOT_WRITABLE to GenerateWebFontsError', async () => {
        initWfg(validInitOptions,);
        const innerError = new commonErrors.Error(errors.ERR_OUTDIR_NOT_WRITABLE, new Error('EACCES',),);
        WebFontGenerator.mockImplementation(() => ({
            generate: jest.fn().mockRejectedValue(innerError,),
        }),);

        await expect(generateWebFonts({
            sourceType: 'md5',
            md5: '1937982c863280980aab37c09b5cd917',
            fontFormats: ['woff',],
        },),).rejects.toMatchObject({
            name: 'GenerateWebFontsError',
            code: errors.ERR_OUTDIR_NOT_WRITABLE,
            message: 'Output directory is not writable',
        },);
    },);

    test('maps ERR_WFM_DOWNLOAD to GenerateWebFontsError', async () => {
        initWfg(validInitOptions,);
        const downloadUrl = 'https://wfm.example.com/font/abc123';
        const nestedInner = new Error('ECONNREFUSED',);
        nestedInner.downloadUrl = downloadUrl;
        const innerError = new commonErrors.Error(errors.ERR_WFM_DOWNLOAD, nestedInner,);
        WebFontGenerator.mockImplementation(() => ({
            generate: jest.fn().mockRejectedValue(innerError,),
        }),);

        await expect(generateWebFonts({
            sourceType: 'md5',
            md5: '1937982c863280980aab37c09b5cd917',
            fontFormats: ['woff',],
        },),).rejects.toMatchObject({
            name: 'GenerateWebFontsError',
            code: errors.ERR_WFM_DOWNLOAD,
            message: `Unable to download source font from WFM: ${downloadUrl}`,
        },);
    },);

    test('maps ERR_CREATE_DIR to GenerateWebFontsError', async () => {
        initWfg(validInitOptions,);
        const innerError = new commonErrors.Error(errors.ERR_CREATE_DIR, new Error('mkdir failed',),);
        WebFontGenerator.mockImplementation(() => ({
            generate: jest.fn().mockRejectedValue(innerError,),
        }),);

        await expect(generateWebFonts({
            sourceType: 'md5',
            md5: '1937982c863280980aab37c09b5cd917',
            fontFormats: ['woff',],
        },),).rejects.toMatchObject({
            name: 'GenerateWebFontsError',
            code: errors.ERR_CREATE_DIR,
            message: 'Unable to create output directory',
        },);
    },);
},);
