const GenerateWebFontsError = require('./GenerateWebFontsError',);
const { generateWebFontsWithCleanup, } = require('./generateWebFonts',);

/**
 * Generate web font sizes programmatically (no URLs in response)
 * @param {Object} params flat input params
 * @returns {Promise<Array>} size result list
 */
async function generateWebFontSizes(params,) {
    try {
        const results = await generateWebFontsWithCleanup(params,);
        return results.map((item,) => {
            const { url, ...rest } = item;
            return rest;
        },);
    } catch (error) {
        if (error instanceof GenerateWebFontsError && error.code === 'ERR_GENERATION_FAILED') {
            const message = 'Unable to generate webfonts and calculate size for the given source font';
            throw new GenerateWebFontsError(message, error.code, error.innerError, error.logObj,);
        }
        throw error;
    }
}

module.exports = {
    generateWebFontSizes,
    GenerateWebFontsError,
};
