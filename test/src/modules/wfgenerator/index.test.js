jest.mock('../../../../src/lib/wfgConfig',);
jest.mock('../../../../src/lib/ensureWritablePath', () => ({
    ensureWritableDirectory: jest.fn(),
}),);

const fsExtra = require('fs-extra',);
const uuid = require('uuid',);
const commonErrors = require('common-errors',);
const mockLibFont = require('@monotype/module-wfs-subsetter',);
const wfgConfig = require('../../../../src/lib/wfgConfig',);
const SourceFont = require('../../../../src/lib/datamodels/source',);
const mockFontDownloader = require('../../../__mocks__/fontdownloader',);
const mockWFUploader = require('../../../__mocks__/wfuploader',);
const mockWFKey = require('../../../__mocks__/wfkey',);
const mockAnalytics = require('../../../__mocks__/analytics',);
const testData = require('./__testdata__',);
const errors = require('../../../../src/lib/core/errors',);
const { ensureWritableDirectory, } = require('../../../../src/lib/ensureWritablePath',);
const {
    WFList,
} = require('../../../../src/lib/datamodels/webFont',);
const WebFontGenerator = require('../../../../src/modules/wfgenerator',);
const WfKey = require('../../../../src/modules/wfkey',);
const { URList, } = require('../../../../src/lib/datamodels/unicodeRange',);

jest.mock('../../../../src/lib/analytics', () => mockAnalytics,);

// FontDownloader mock
jest.mock('../../../../src/modules/fontdownloader', () => mockFontDownloader,);

// WFUploader mock
jest.mock('../../../../src/modules/wfuploader', () => mockWFUploader,);

// WFKey mock
jest.mock('../../../../src/modules/wfkey', () => mockWFKey,);

// config mock
const mockConfig = {
    supportedSourceFontTypes: {
        md5: 0,
        fontFile: 1,
        fontURL: 2,
    },
    'S3Details.persistentBucketWebfontFolder': 'release_1.1.9',
    outDir: './',
    noObfuscateFontsFormats: ['otf', 'ttf',],
};
wfgConfig.get.mockImplementation((key,) => mockConfig[key],);

/**
 * getLibFontParams
 * @param {WebFont} webFont webfont
 * @param {String} sourceRefVal source font reference value (for anonymize)
 * @param {Boolean} anonymize whether to anonymize
 * @returns {Object} undefined
 */
function getLibFontParams(webFont, sourceRefVal = null, anonymize = false,) {
    const params = {
        sourceFontPath: '1234/sourceFont',
        outFileName: 'webfontkey',
        outDir: '1234',
        webFontFormats: [
            webFont.fontFormat,
        ],
        obfuscate: true,
        unicodeRanges: webFont.subset.toJSON(),
        isOpenTypeRequired: true,
        licenceMetadata: webFont.licenceMetadata,
        lineHeightAdjustment: false,
    };
    if (anonymize && sourceRefVal) {
        params.anonymize = sourceRefVal;
    }
    if (webFont.subset.length === 0) {
        delete params.unicodeRanges;
    }
    if (Object.keys(webFont.licenceMetadata,).length === 0) {
        delete params.licenceMetadata;
    }
    return params;
}

describe('wfgenerator test suits', () => {
    let webFontGenerator;
    let sourceFont = new SourceFont().parse({
        type: 0,
        refVal: 'md5refVal',
    },);

    beforeEach(() => {
        ensureWritableDirectory.mockImplementation(() => {},);
        fsExtra.ensureDir.mockResolvedValue(true,);
        fsExtra.remove.mockResolvedValue(true,);
        mockFontDownloader.download.mockResolvedValue(true,);
        mockWFKey.getKey.mockReturnValue('webfontkey',);
        mockWFUploader().persistUpload.mockResolvedValue('https://dummy-url-of-s3.woff',);
        mockWFUploader().tempUpload.mockResolvedValue('https://dummy-url-of-s3.woff',);
        mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys.mockResolvedValue(
            new Map([['release_1.1.9/md5refVal/webfontkey', {
                preSignedUrl: 'https://dummy-url-of-s3.woff',
                size: 10,
            },],],),
        );
        fsExtra.createReadStream.mockReturnValue('testStream',);
        fsExtra.stat.mockReturnValue({ size: 10, },);
        mockLibFont().convertSubset.mockResolvedValue(true,);
        uuid.v1.mockReturnValue('1234',);
        WfKey.getKey.mockReturnValue('webfontkey',);
        jest.clearAllMocks();
        webFontGenerator = new WebFontGenerator({ type: SourceFont.types.md5, }, [],);
        mockAnalytics.logInfo.mockClear();
        mockAnalytics.logError.mockClear();
    },);

    test('should return a valid object for given valid input if sourceType is 0 and key is available in cache', async () => {
        sourceFont = new SourceFont().parse({
            type: 0,
            refVal: 'md5refVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const objArray = await webFontGenerator
            .generate();

        expect(WfKey.getKey,).toBeCalledTimes(3,);
        expect(WfKey.getKey,)
            .toHaveBeenNthCalledWith(1, testData.webFont, sourceFont,);
        expect(mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys,).toBeCalledTimes(1,);
        expect(mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys,)
            .toBeCalledWith('release_1.1.9/md5refVal/', [
                'release_1.1.9/md5refVal/webfontkey',
                'release_1.1.9/md5refVal/webfontkey',
                'release_1.1.9/md5refVal/webfontkey',
            ],);
        expect(fsExtra.ensureDir,).toBeCalledTimes(0,);
        expect(mockFontDownloader.download,).toBeCalledTimes(0,);
        expect(fsExtra.remove,).toBeCalledTimes(0,);
        expect(objArray,)
            .toStrictEqual(testData.generatedList,);
    },);
    test('should return a valid object for given valid input if sourceType is 0 and key is not available in cache', async () => {
        mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys.mockResolvedValue(new Map(),);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const objArray = await webFontGenerator
            .generate();

        expect(WfKey.getKey,).toBeCalledTimes(3,);
        expect(WfKey.getKey,)
            .toHaveBeenNthCalledWith(1, testData.webFont, sourceFont,);
        expect(mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys,).toBeCalledTimes(1,);
        expect(fsExtra.ensureDir,).toBeCalledTimes(1,);
        expect(mockFontDownloader.download,).toBeCalledTimes(1,);
        expect(mockWFUploader().persistUpload,).toBeCalledTimes(3,);
        expect(objArray,)
            .toStrictEqual(testData.generatedList,);
    },);
    test('should return a valid object for given valid input if sourceType is 1 and key will not be checked in cache', async () => {
        sourceFont = new SourceFont().parse({
            type: 1,
            refVal: 'filename',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const objArray = await webFontGenerator
            .generate();

        expect(WfKey.getKey,).toBeCalledTimes(3,);
        expect(mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys,).toBeCalledTimes(0,);
        expect(objArray,)
            .toStrictEqual(testData.generatedList,);
    },);
    test('should generate webfonts for md5', async () => {
        mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys.mockResolvedValue(new Map(),);
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.md5,
            refVal: 'md5refVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const generatedList = await webFontGenerator.generate();

        expect(fsExtra.ensureDir,).toBeCalledTimes(1,);
        expect(fsExtra.ensureDir,).toBeCalledWith('1234',);
        expect(mockFontDownloader.download,).toBeCalledTimes(1,);
        expect(mockFontDownloader.download,).toBeCalledWith(sourceFont, '1234/sourceFont',);
        expect(mockWFKey.getKey,).toBeCalledTimes(wfList.length,);
        expect(mockLibFont().convertSubset,).toBeCalledTimes(wfList.length,);
        expect(mockWFUploader().persistUpload,).toBeCalledTimes(wfList.length,);

        const shouldAnonymize = wfList.length > 0 && wfList[0].anonymize;

        for (let index = 0; index < wfList.length; index += 1) {
            const webFont = wfList[index];
            expect(fsExtra.createReadStream,)
                .toHaveBeenNthCalledWith(index + 1, `1234/webfontkey.${webFont.fontFormat}`,);
            expect(mockWFKey.getKey,)
                .toHaveBeenNthCalledWith(index + 1, webFont, sourceFont,);
            expect(mockLibFont,)
                .toHaveBeenNthCalledWith(index + 1, getLibFontParams(webFont, sourceFont.refVal, shouldAnonymize,),);
            expect(mockWFUploader().persistUpload,)
                .toHaveBeenNthCalledWith(index + 1, 'testStream', 'release_1.1.9/md5refVal/webfontkey',);
        }
        expect(fsExtra.remove,).toBeCalledTimes(1,);
        expect(fsExtra.remove,).toBeCalledWith('1234',);
        expect(generatedList,).toStrictEqual(testData.generatedList,);
    },);

    test('should handle outDir not writable error', async () => {
        mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys.mockResolvedValue(new Map(),);
        const testError = new commonErrors.Error(
            errors.ERR_OUTDIR_NOT_WRITABLE,
            new Error('EACCES',),
        );
        ensureWritableDirectory.mockImplementation(() => {
            throw testError;
        },);
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.md5,
            refVal: 'md5refVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        try {
            await webFontGenerator.generate();
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_OUTDIR_NOT_WRITABLE,);
            expect(fsExtra.remove,).toBeCalledTimes(0,);
        }
    },);
    test('should handle ensureDir error', async () => {
        mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys.mockResolvedValue(new Map(),);
        const testError = new Error('Error',);
        ensureWritableDirectory.mockImplementation(() => {},);
        fsExtra.ensureDir.mockRejectedValueOnce(testError,);
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.md5,
            refVal: 'md5refVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        try {
            await webFontGenerator.generate();
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_CREATE_DIR,);
            expect(error.inner_error,).toBe(testError,);
            /* should not try to remove dir if it
                was not created sucessfully */
            expect(fsExtra.remove,).toBeCalledTimes(0,);
        }
    },);
    test('should handle download error', async () => {
        mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys.mockResolvedValue(new Map(),);
        const testError = new Error('Error',);
        mockFontDownloader.download.mockRejectedValueOnce(testError,);
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.md5,
            refVal: 'md5refVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        try {
            await webFontGenerator.generate();
        } catch (error) {
            expect(error,).toBe(testError,);
            expect(fsExtra.remove,).toBeCalledTimes(1,);
        }
    },);
    test('should handle remove error', async () => {
        mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys.mockResolvedValue(new Map(),);
        const testError = new Error('Error',);
        fsExtra.remove.mockRejectedValueOnce(testError,);
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.md5,
            refVal: 'md5refVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        try {
            await webFontGenerator.generate();
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_REMOVE_DIR,);
            expect(error.inner_error,).toBe(testError,);
        }
    },);
    test('should handle convertSubset error', async () => {
        mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys.mockResolvedValue(new Map(),);
        const testError = new Error('Error',);
        mockLibFont().convertSubset.mockRejectedValue(testError,);
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.md5,
            refVal: 'md5refVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const res = await webFontGenerator.generate();
        for (let i = 0; i < res.length; i += 1) {
            expect(res[i].error.message,).toBe(errors.ERR_LIBFONT,);
            expect(res[i].error.inner_error,).toBe(testError,);
        }
    },);
    test('should handle persistUpload error, only for first font', async () => {
        mockWFUploader().batchGeneratePreSignedUrlsForExistingKeys.mockResolvedValue(new Map(),);
        const testError = new commonErrors.Error(errors.ERR_UPLOAD_FONT, new Error('Error',),);
        mockWFUploader().persistUpload.mockRejectedValueOnce(testError,);
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.md5,
            refVal: 'md5refVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const res = await webFontGenerator.generate();
        expect(res[0].error,).toBe(testError,);
        for (let i = 1; i < res.length; i += 1) {
            expect(res[i].error,).toBe(null,);
            expect(res[i],).toEqual(testData.generatedList[i],);
        }
    },);
    test('should generate webfonts for fontFile', async () => {
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.fontFile,
            refVal: 'fontFilerefVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const res = await webFontGenerator.generate();

        expect(mockWFUploader().tempUpload,).toBeCalledTimes(wfList.length,);
        expect(mockWFUploader().persistUpload,).not.toBeCalled();
        expect(res,).toStrictEqual(testData.generatedList,);
    },);
    test('should handle generate error', async () => {
        const testError = new commonErrors.Error(errors.ERR_UPLOAD_FONT, new Error('Error',),);
        mockWFUploader().tempUpload.mockRejectedValue(testError,);
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.fontFile,
            refVal: 'fontFilerefVal',
        },);
        const wfList = new WFList().parse(testData.wflistArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const res = await webFontGenerator.generate();
        for (let i = 0; i < res.length; i += 1) {
            expect(res[i].error,).toBe(testError,);
            expect(res[i].url,).toBe(null,);
        }
    },);
    test('should generate webfonts when there are no subsets', async () => {
        const testArray = [
            { ...testData.wflistArray[0], },
        ];
        testArray[0].subset = [];
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.fontFile,
            refVal: 'fontFilerefVal',
        },);
        const wfList = new WFList().parse(testArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const res = await webFontGenerator.generate();

        const expectedResponse = [
            { ...testData.generatedList[0], },
        ];
        expectedResponse[0].webFont.subset = new URList().parse([],);
        expect(res,).toStrictEqual(expectedResponse,);
    },);
    test('should generate webfonts when there are no licenceMetadata', async () => {
        const testArray = [
            { ...testData.wflistArray[0], },
        ];
        testArray[0].subset = [];
        testArray[0].licenceMetadata = {};
        sourceFont = new SourceFont().parse({
            type: SourceFont.types.fontFile,
            refVal: 'fontFilerefVal',
        },);
        const wfList = new WFList().parse(testArray,);
        webFontGenerator = new WebFontGenerator(sourceFont, wfList,);
        const res = await webFontGenerator.generate();
        const expectedResponse = [
            { ...testData.generatedList[0], },
        ];
        expectedResponse[0].webFont.licenceMetadata = {};
        expect(res,).toStrictEqual(expectedResponse,);
    },);
},);
