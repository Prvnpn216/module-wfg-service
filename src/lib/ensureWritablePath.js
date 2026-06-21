const fs = require('fs',);
const commonErrors = require('common-errors',);
const errors = require('./core/errors',);

/**
 * Ensure directory exists and is writable.
 * @param {String} dirPath directory path
 * @returns {undefined}
 */
function ensureWritableDirectory(dirPath,) {
    try {
        fs.mkdirSync(dirPath, { recursive: true, },);
        fs.accessSync(dirPath, fs.constants.W_OK,);
    } catch (err) {
        const innerError = new Error(
            `Directory is not writable: ${dirPath} (${err.code || err.message})`,
        );
        innerError.cause = err;
        throw new commonErrors.Error(errors.ERR_OUTDIR_NOT_WRITABLE, innerError,);
    }
}

module.exports = {
    ensureWritableDirectory,
};
