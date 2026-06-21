const wfgConfig = require('../src/lib/wfgConfig',);
const { generateWebFontsWithCleanup, } = require('../src/lib/generateWebFonts',);
const { generateWebFontSizes: generateWebFontSizesImpl, } = require('../src/lib/generateWebFontSizes',);
const { validateFlatParams, } = require('../src/lib/webfontRequest',);

let initialized = false;

/**
 * Validate required initWfg options
 * @param {Object} options init options
 * @returns {undefined}
 */
function validateOptions(options,) {
    const missing = [];
    if (!options.S3Details || !options.S3Details.persistentBucket) {
        missing.push('S3Details.persistentBucket',);
    }
    if (!options.S3Details || !options.S3Details.tempBucket) {
        missing.push('S3Details.tempBucket',);
    }
    if (!options.wfmBaseUrl) {
        missing.push('wfmBaseUrl',);
    }
    if (missing.length > 0) {
        throw new Error(`initWfg missing required option(s): ${missing.join(', ',)}`,);
    }
}

/**
 * Initialize WFG configuration (call once at startup)
 * @param {Object} options configuration options
 * @returns {undefined}
 */
function initWfg(options = {},) {
    validateOptions(options,);
    wfgConfig.setOptions(options,);
    initialized = true;
}

/**
 * Assert initWfg was called
 * @returns {undefined}
 */
function assertInitialized() {
    if (!initialized) {
        throw new Error('Call initWfg(options) before generateWebFonts',);
    }
}

/**
 * Generate web fonts (requires initWfg)
 * @param {Object} params generation params
 * @returns {Promise<Array>} results
 */
function generateWebFonts(params,) {
    assertInitialized();
    return generateWebFontsWithCleanup(params,);
}

/**
 * Generate web font sizes (requires initWfg)
 * @param {Object} params generation params
 * @returns {Promise<Array>} results
 */
function generateWebFontSizes(params,) {
    assertInitialized();
    return generateWebFontSizesImpl(params,);
}

module.exports = {
    initWfg,
    generateWebFonts,
    generateWebFontSizes,
    validateFlatParams,
    _resetForTests: () => {
        initialized = false;
        wfgConfig.reset();
    },
};
