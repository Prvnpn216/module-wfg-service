const fs = require('fs',);
const commonErrors = require('common-errors',);
const errors = require('../../../../src/lib/core/errors',);
const mockStream = require('../../../__mocks__/stream',);

jest.mock('fs',);

const mockResponseStream = mockStream();
fs.createReadStream.mockImplementation(() => mockResponseStream,);

const Fontfile = require('../../../../src/modules/fontdownloader/fontfile',);

const fontFileObj = {
    fontFile: {
        filepath: '/xyz',
    },
};

describe('Download using font url test suite', () => {
    afterEach(() => {
        jest.clearAllMocks();
    },);

    test('Download should throw error if fonturl param is invalid', async () => {
        const expectedError = {
            message: errors.ERR_DOWNLOAD_FONT,
            inner_error: new Error('Invalid font file',),
        };

        try {
            await Fontfile.download({},);
        } catch (error) {
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(error,).toStrictEqual(expectedError,);
        }
    },);

    test('Download should return a read stream', async () => {
        mockResponseStream.once.mockImplementation((event, cb,) => {
            if (event === 'open') {
                cb();
            }
        },);
        const val = await Fontfile.download(fontFileObj.fontFile,);

        expect(val,).toStrictEqual(mockResponseStream,);
        expect(mockResponseStream.once,).toBeCalledTimes(2,);
        expect(mockResponseStream.once.mock.calls[0][0],).toBe('open',);
        expect(mockResponseStream.once.mock.calls[1][0],).toBe('error',);
    },);

    test('Should reject with error when error callback called', async () => {
        const error = new Error('Failure',);
        mockResponseStream.once.mockImplementation((event, cb,) => {
            if (event === 'error') {
                cb(error,);
            }
        },);

        try {
            await Fontfile.download(fontFileObj.fontFile,);
        } catch (err) {
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(err.message,).toBe(errors.ERR_DOWNLOAD_FONT,);
            expect(err.inner_error,).toBe(error,);
        }
    },);
},);
