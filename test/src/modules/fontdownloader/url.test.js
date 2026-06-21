const commonErrors = require('common-errors',);
const axios = require('axios',);
const mockStream = require('../../../__mocks__/stream',);
const errors = require('../../../../src/lib/core/errors',);
const mockAnalytics = require('./__testData__',);

jest.mock('stream', () => ({
    PassThrough: jest.fn(() => 'Test',),
}),);

const mockRequestStream = mockStream();
const Url = require('../../../../src/modules/fontdownloader/url',);

const fontUrl = '/xyz';

jest.mock('../../../../src/lib/analytics', () => mockAnalytics,);

jest.mock('axios', () => ({
    get: jest.fn(),
}),);

describe('Download using font url test suite', () => {
    afterEach(() => {
        jest.clearAllMocks();
    },);

    test('Download should throw error if fonturl param is invalid', async () => {
        const expectedError = {
            message: errors.ERR_DOWNLOAD_FONT,
            inner_error: new Error('Invalid font url or font url does not exist.',),
        };

        try {
            await Url.download(null,);
        } catch (error) {
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(error,).toStrictEqual(expectedError,);
        }
    },);

    test('Should reject when response status is not 200', async () => {
        axios.get.mockResolvedValueOnce({
            status: 205,
            statusText: 'some error',
            headers: {},
            data: mockRequestStream,
        },);

        try {
            await Url.download(fontUrl,);
        } catch (err) {
            expect(err.message,).toBe(errors.ERR_DOWNLOAD_FONT,);
        }
    },);

    test('Should use ERR_WFM_DOWNLOAD for WFM network failures', async () => {
        const networkError = new Error('connect ECONNREFUSED',);
        networkError.code = 'ECONNREFUSED';
        axios.get.mockRejectedValueOnce(networkError,);

        try {
            await Url.download(fontUrl, { downloadSource: 'wfm', },);
        } catch (err) {
            expect(err.message,).toBe(errors.ERR_WFM_DOWNLOAD,);
            expect(err.inner_error.message,).toContain(fontUrl,);
            expect(err.inner_error.downloadUrl,).toBe(fontUrl,);
            expect(err.inner_error.message,).toContain('ECONNREFUSED',);
        }
    },);

    test('Should resolve with passthrough stream when response status is 200', async () => {
        axios.get.mockResolvedValueOnce({
            status: 200,
            headers: {},
            data: mockRequestStream,
        },);

        const result = await Url.download(fontUrl,);
        expect(result,).toBe('Test',);
    },);
},);
