const commonErrors = require('common-errors',);
const fsExtra = require('fs-extra',);
const WebFontGenerator = require('../modules/wfgenerator',);
const errors = require('./core/errors',);
const GenerateWebFontsError = require('./GenerateWebFontsError',);
const { validateLite, } = require('./validateLite',);
const {
    normalizeFlatParams,
    createWFList,
    buildSourceFont,
    mapGenerateResults,
} = require('./webfontRequest',);

/**
 * Apply anonymize rules for md5 source type
 * @param {String} sourceType source type
 * @param {Object} body request body
 * @returns {undefined}
 */
function applyAnonymizeRules(sourceType, body,) {
    if (body.anonymize && body.anonymize === true) {
        if (!sourceType || sourceType.toLowerCase() !== 'md5') {
            throw new GenerateWebFontsError(
                'source type is not supported for anonymize request',
                'ERR_ANONYMIZE_SOURCE',
            );
        }
        Object.assign(body, { anonymize: true, },);
    } else {
        Object.assign(body, { anonymize: false, },);
    }
}

/**
 * Extract WFM font download URL from a download error chain.
 * @param {Error} error common-errors download failure
 * @returns {String|undefined} download url if present
 */
function getWfmDownloadUrlFromError(error,) {
    const inner = error && error.inner_error;
    if (inner && inner.downloadUrl) {
        return inner.downloadUrl;
    }
    if (inner && inner.message) {
        const match = inner.message.match(/Failed to download font from (\S+)/,);
        if (match) {
            return match[1];
        }
    }
    return undefined;
}

/**
 * Generate web fonts programmatically
 * @param {Object} params flat input params
 * @returns {Promise<Array>} result list
 */
async function generateWebFonts(params,) {
    validateLite(params,);
    const { sourceType, body, rawParams, } = normalizeFlatParams(params,);
    applyAnonymizeRules(sourceType, body,);
    const wfList = createWFList(body,);
    const sourceFont = buildSourceFont(sourceType, rawParams,);
    let objArray;
    try {
        objArray = await new WebFontGenerator(sourceFont, wfList,).generate();
    } catch (error) {
        if (error.message === errors.ERR_OUTDIR_NOT_WRITABLE) {
            throw new GenerateWebFontsError(
                'Output directory is not writable',
                errors.ERR_OUTDIR_NOT_WRITABLE,
                error,
            );
        }
        if (error.message === errors.ERR_CREATE_DIR) {
            throw new GenerateWebFontsError(
                'Unable to create output directory',
                errors.ERR_CREATE_DIR,
                error,
            );
        }
        if (error.message === errors.ERR_WFM_DOWNLOAD) {
            const downloadUrl = getWfmDownloadUrlFromError(error,);
            const message = downloadUrl
                ? `Unable to download source font from WFM: ${downloadUrl}`
                : 'Unable to download source font from WFM';
            throw new GenerateWebFontsError(
                message,
                errors.ERR_WFM_DOWNLOAD,
                error,
            );
        }
        if (error.message === errors.ERR_DOWNLOAD_FONT) {
            throw new GenerateWebFontsError(
                'Unable to download source font',
                errors.ERR_DOWNLOAD_FONT,
                error,
            );
        }
        throw error;
    }
    if (!objArray.find((obj,) => obj.url != null,)) {
        const logObj = objArray.map((obj,) => ({
            fontFormat: obj.webFont.fontFormat,
            isOpenTypeRequired: body.includeOpenType,
            licenceMetadata: body.licenceMetadata,
            lineHeightAdjustment: body.lineHeightAdjustment,
            webFontSize: obj.size,
            error: JSON.stringify(
                obj.error,
                Object.getOwnPropertyNames(obj.error,),
            ),
        }),);
        throw new GenerateWebFontsError(
            'Unable to generate webfonts for the given source font',
            'ERR_GENERATION_FAILED',
            null,
            logObj,
        );
    }
    return mapGenerateResults(objArray, { includeUrls: true, },);
}

/**
 * Clean up uploaded font file after generation
 * @param {String} sourceType source type
 * @param {Object} params raw params
 * @returns {Promise<undefined>} Resolves when cleanup completes
 */
async function cleanupFontFile(sourceType, params,) {
    if (sourceType === 'fontFile' && params.fontFile && params.fontFile.path) {
        try {
            await fsExtra.remove(params.fontFile.path,);
        } catch (err) {
            throw new commonErrors.Error(
                'Internal Error while removing file',
                err,
            );
        }
    }
}

/**
 * Generate web fonts with font file cleanup
 * @param {Object} params flat input params
 * @returns {Promise<Array>} result list
 */
async function generateWebFontsWithCleanup(params,) {
    try {
        return await generateWebFonts(params,);
    } finally {
        await cleanupFontFile(params.sourceType, params,);
    }
}

module.exports = {
    generateWebFonts,
    generateWebFontsWithCleanup,
    GenerateWebFontsError,
};
