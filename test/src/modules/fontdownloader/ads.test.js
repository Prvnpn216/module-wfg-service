const { fail, } = require('assert',);
const commonErrors = require('common-errors',);
const wfgConfig = require('../../../../src/lib/wfgConfig',);

jest.mock('../../../../src/lib/wfgConfig',);
const mockURL = require('../../../__mocks__/fontdownloader_url',);
const errors = require('../../../../src/lib/core/errors',);
const testData = require('./__testData__',);

wfgConfig.get.mockImplementation((key,) => testData.testConfigData[key],);

jest.mock('util',);
jest.mock('../../../../src/modules/fontdownloader/url', () => mockURL,);

const mdFive = '1234';

const ads = require('../../../../src/modules/fontdownloader/ads',);

describe('Download font from ADS Test Suite', () => {
    afterEach(() => {
        jest.clearAllMocks();
        delete process.env.ADS_API_KEY;
    },);

    beforeEach(() => {
        process.env.ADS_API_KEY = 'testKey';
    },);

    test('Download should throw error if md5 is invalid', async () => {
        const expectedError = new Error('Invalid MD5 or MD5 does not exist.',);
        try {
            await ads.download(null,);
        } catch (error) {
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(error.message,).toBe(errors.ERR_DOWNLOAD_FONT,);
            expect(error.inner_error,).toStrictEqual(expectedError,);
        }
    },);

    test('If successful, should return with some value', async () => {
        mockURL.download.mockImplementation((url,) => Promise.resolve(url,),);
        const downloadUrl = 'https://webfontmaster-test.monotype.com/v2/1234';
        const result = await ads.download(mdFive,);
        expect(mockURL.download,)
            .toBeCalledWith(downloadUrl, { downloadSource: 'wfm', },);
        expect(result,).toBe(downloadUrl,);
    },);

    test('should return error if download fail', async () => {
        const error = new Error('Failed to generate signed url, ADS signed URL gives :- statusCode: 404 , body: {"a":{"b":"abcd"}}',);
        mockURL.download.mockImplementation(() => {
            throw error;
        },);
        try {
            await ads.download(mdFive,);
            fail();
        } catch (err) {
            expect(err,).toStrictEqual(error,);
        }
    },);
},);
