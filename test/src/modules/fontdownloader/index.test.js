const fs = require('fs',);
const wfgConfig = require('../../../../src/lib/wfgConfig',);

jest.mock('../../../../src/lib/wfgConfig',);
jest.mock('../../../../src/lib/ensureWritablePath', () => ({
    ensureWritableDirectory: jest.fn(),
}),);
const mockADSDownloader = require('../../../__mocks__/fontdownloader_ads',);
const mockFileDownloader = require('../../../__mocks__/fontdownloader_file',);
const mockURLDownloader = require('../../../__mocks__/fontdownloader_url',);
const mockStream = require('../../../__mocks__/stream',);
const SourceFont = require('../../../../src/lib/datamodels/source',);
const errors = require('../../../../src/lib/core/errors',);
const { ensureWritableDirectory, } = require('../../../../src/lib/ensureWritablePath',);

const mockConfig = {
    supportedSourceFontTypes: {
        md5: 0,
        fontFile: 1,
        fontURL: 2,
    },
};
wfgConfig.get.mockImplementation((key,) => mockConfig[key],);

jest.mock('../../../../src/modules/fontdownloader/ads', () => mockADSDownloader,);
jest.mock('../../../../src/modules/fontdownloader/fontfile', () => mockFileDownloader,);
jest.mock('../../../../src/modules/fontdownloader/url', () => mockURLDownloader,);
jest.mock('fs',);

const FontDownloader = require('../../../../src/modules/fontdownloader',);

const mockDownloadStream = mockStream();
const mockFsWriteStream = mockStream();

describe('Font Downloader Test Suite', () => {
    beforeEach(() => {
        mockADSDownloader.download.mockResolvedValueOnce(mockDownloadStream,);
        fs.createWriteStream.mockReturnValueOnce(mockFsWriteStream,);
        ensureWritableDirectory.mockImplementation(() => {},);
    },);
    test('should call the correct download method', async () => {
        mockFsWriteStream.once.mockImplementation((event, cb,) => {
            if (event === 'finish') {
                cb();
            }
        },);
        const res = await FontDownloader.download(new SourceFont().parse({
            type: SourceFont.types.md5,
            refVal: 'test',
        },), '/tmp/out/sourceFont',);

        expect(ensureWritableDirectory,).toBeCalledWith('/tmp/out',);
        expect(res,).toBe(null,);
        expect(mockADSDownloader.download,).toHaveBeenCalledTimes(1,);
        expect(mockDownloadStream.pipe,).toHaveBeenCalledTimes(1,);
        expect(mockDownloadStream.pipe,).toHaveBeenCalledWith(mockFsWriteStream,);
        expect(mockDownloadStream.once.mock.calls[0][0],).toBe('error',);
        expect(mockDownloadStream.once,).toHaveBeenCalledTimes(1,);
        expect(mockFsWriteStream.pipe,).toHaveBeenCalledTimes(0,);
        expect(mockFsWriteStream.once.mock.calls[0][0],).toBe('error',);
        expect(mockFsWriteStream.once.mock.calls[1][0],).toBe('finish',);
        expect(mockFsWriteStream.once,).toHaveBeenCalledTimes(2,);
    },);
    test('should handle source stream errors', async () => {
        const testError = new Error('Error',);
        mockDownloadStream.once.mockImplementationOnce((event, cb,) => {
            cb(testError,);
        },);

        try {
            await FontDownloader.download(new SourceFont().parse({
                type: SourceFont.types.md5,
                refVal: 'test',
            },), '/tmp/out/sourceFont',);
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_DOWNLOAD_FONT,);
            expect(error.inner_error,).toBe(testError,);
        }
    },);
    test('should handle destination stream errors', async () => {
        const testError = new Error('EACCES',);
        testError.code = 'EACCES';
        mockFsWriteStream.once.mockImplementation((event, cb,) => {
            if (event === 'error') {
                cb(testError,);
            }
        },);

        try {
            await FontDownloader.download(new SourceFont().parse({
                type: SourceFont.types.md5,
                refVal: 'test',
            },), '/tmp/out/sourceFont',);
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_OUTDIR_NOT_WRITABLE,);
            expect(error.inner_error,).toBe(testError,);
        }
    },);
    test('should propagate WFM download errors', async () => {
        const wfmError = new Error(errors.ERR_WFM_DOWNLOAD,);
        mockADSDownloader.download.mockReset();
        mockADSDownloader.download.mockRejectedValueOnce(wfmError,);

        await expect(FontDownloader.download(new SourceFont().parse({
            type: SourceFont.types.md5,
            refVal: 'test',
        },), '/tmp/out/sourceFont',),).rejects.toBe(wfmError,);
    },);
},);
