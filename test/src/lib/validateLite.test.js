jest.unmock('../../../src/lib/wfgConfig',);
const errors = require('../../../src/lib/core/errors',);
const { validateLite, } = require('../../../src/lib/validateLite',);

const validMdFiveParams = {
    sourceType: 'md5',
    md5: '1937982c863280980aab37c09b5cd917',
    fontFormats: ['woff',],
};

describe('validateLite', () => {
    test('throws ERR_INVALID_ARGS for non-object params', () => {
        try {
            validateLite(null,);
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_INVALID_ARGS,);
            expect(error.inner_error.message,).toBe('Invalid params',);
        }
    },);

    test('throws ERR_INVALID_ARGS for invalid sourceType', () => {
        try {
            validateLite({ sourceType: 'invalid', fontFormats: ['woff',], },);
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_INVALID_ARGS,);
            expect(error.inner_error.message,).toBe('Invalid sourceType',);
        }
    },);

    test('throws ERR_INVALID_ARGS when fontFormats is missing', () => {
        try {
            validateLite({ sourceType: 'md5', md5: 'abc', },);
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_INVALID_ARGS,);
            expect(error.inner_error.message,).toBe('fontFormats is required',);
        }
    },);

    test('throws ERR_INVALID_ARGS when md5 is missing for md5 sourceType', () => {
        try {
            validateLite({ sourceType: 'md5', fontFormats: ['woff',], },);
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_INVALID_ARGS,);
            expect(error.inner_error.message,).toBe('md5 is required for sourceType md5',);
        }
    },);

    test('throws ERR_INVALID_ARGS for invalid subset shape', () => {
        try {
            validateLite({
                ...validMdFiveParams,
                subsets: [{ start: '0041', },],
            },);
        } catch (error) {
            expect(error.message,).toBe(errors.ERR_INVALID_ARGS,);
            expect(error.inner_error.message,).toBe('subset start and end are required',);
        }
    },);

    test('does not throw for valid md5 params', () => {
        expect(() => validateLite(validMdFiveParams,),).not.toThrow();
    },);

    test('does not validate md5 hex format (lite validation only)', () => {
        expect(() => validateLite({
            sourceType: 'md5',
            md5: 'not-a-valid-32-char-md5',
            fontFormats: ['woff',],
        },),).not.toThrow();
    },);
},);
