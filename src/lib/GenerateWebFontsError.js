/**
 * Error thrown by generateWebFonts when generation fails
 */
class GenerateWebFontsError extends Error {
    /**
     * Creates a GenerateWebFontsError instance.
     * @param {String} message error message
     * @param {String} code error code
     * @param {Error} innerError inner error
     * @param {Object} logObj log object
     */
    constructor(message, code, innerError, logObj,) {
        super(message,);
        this.name = 'GenerateWebFontsError';
        this.code = code;
        this.innerError = innerError;
        this.logObj = logObj;
    }
}

module.exports = GenerateWebFontsError;
