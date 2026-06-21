const commonErrors = require('common-errors',);
const wfgConfig = require('./wfgConfig',);
const errors = require('./core/errors',);

/**
 * Throw ERR_INVALID_ARGS for lite validation failures.
 * @param {String} message validation message
 * @returns {undefined}
 */
function throwInvalidArgs(message,) {
    throw new commonErrors.Error(errors.ERR_INVALID_ARGS, new Error(message,),);
}

/**
 * Minimal request guards for programmatic package API (no Joi).
 * @param {Object} params flat generate params
 * @returns {undefined}
 */
function validateLite(params,) {
    if (!params || typeof params !== 'object') {
        throwInvalidArgs('Invalid params',);
    }

    const supportedSourceTypes = Object.keys(
        wfgConfig.get('supportedSourceFontTypes',),
    );
    const { sourceType, } = params;

    if (!sourceType || !supportedSourceTypes.includes(sourceType,)) {
        throwInvalidArgs('Invalid sourceType',);
    }

    const { fontFormats, } = params;
    if (!Array.isArray(fontFormats,) || fontFormats.length === 0) {
        throwInvalidArgs('fontFormats is required',);
    }

    if (sourceType === 'md5' && !params.md5) {
        throwInvalidArgs('md5 is required for sourceType md5',);
    }
    if (sourceType === 'fontFile' && !params.fontFile) {
        throwInvalidArgs('fontFile is required for sourceType fontFile',);
    }
    if (sourceType === 'fontURL' && !params.fontURL) {
        throwInvalidArgs('fontURL is required for sourceType fontURL',);
    }

    if (params.subsets !== undefined && params.subsets !== null) {
        if (!Array.isArray(params.subsets,)) {
            throwInvalidArgs('subsets must be an array',);
        }
        params.subsets.forEach((subset,) => {
            if (!subset || typeof subset !== 'object') {
                throwInvalidArgs('Invalid subset',);
            }
            if (!subset.start || !subset.end) {
                throwInvalidArgs('subset start and end are required',);
            }
        },);
    }
}

module.exports = {
    validateLite,
};
