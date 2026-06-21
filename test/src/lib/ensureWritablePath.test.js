const fs = require('fs',);
const errors = require('../../../src/lib/core/errors',);
const { ensureWritableDirectory, } = require('../../../src/lib/ensureWritablePath',);

describe('ensureWritableDirectory', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    },);

    test('does not throw when directory is writable', () => {
        jest.spyOn(fs, 'mkdirSync',).mockImplementation(() => {},);
        jest.spyOn(fs, 'accessSync',).mockImplementation(() => {},);

        expect(() => ensureWritableDirectory('/tmp/wfg-test',),).not.toThrow();
        expect(fs.mkdirSync,).toBeCalledWith('/tmp/wfg-test', { recursive: true, },);
        expect(fs.accessSync,).toBeCalledWith('/tmp/wfg-test', fs.constants.W_OK,);
    },);

    test('throws ERR_OUTDIR_NOT_WRITABLE when access fails', () => {
        const accessError = new Error('EACCES',);
        accessError.code = 'EACCES';
        jest.spyOn(fs, 'mkdirSync',).mockImplementation(() => {},);
        jest.spyOn(fs, 'accessSync',).mockImplementation(() => {
            throw accessError;
        },);

        try {
            ensureWritableDirectory('/tmp/wfg-test',);
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_OUTDIR_NOT_WRITABLE,);
            expect(error.inner_error.message,).toContain('/tmp/wfg-test',);
            expect(error.inner_error.message,).toContain('EACCES',);
        }
    },);
},);
