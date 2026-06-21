const commonErrors = require('common-errors',);
const Joi = require('joi',);
const _ = require('lodash',);
const { StatusCodes, } = require('http-status-codes',);
const wfgConfig = require('./wfgConfig',);
const {
    WFList,
} = require('./datamodels/webFont',);
const SourceFont = require('./datamodels/source',);
const errors = require('./core/errors',);

/**
 * Convert validation errors to user-safe messages
 * @param {Object} validationError Joi validation error
 * @returns {String} message to be returned in response
 */
function getValidationErrorMessage(validationError,) {
    const [firstDetail = {},] = validationError.details || [];
    const path = firstDetail.path || [];
    const isSubsetStartOrEndValidation = path[0] === 'body'
        && path[1] === 'subsets'
        && (path[path.length - 1] === 'start'
        || path[path.length - 1] === 'end');
    const isLengthValidation = typeof firstDetail.message === 'string'
        && firstDetail.message.includes('length must',);

    if (isSubsetStartOrEndValidation && isLengthValidation) {
        return 'Invalid unicode ranges';
    }

    return validationError.message;
}

/**
 * Parse multipart fontFormats: JSON array string or comma-separated format names
 * @param {String} raw multipart field value
 * @returns {Array} format strings
 */
function parseFontFormatsField(raw,) {
    const trimmed = String(raw,).trim();
    if (trimmed.startsWith('[',)) {
        return JSON.parse(trimmed,);
    }
    if (trimmed.startsWith('{',)) {
        return JSON.parse(trimmed,);
    }
    if (trimmed.includes(',',)) {
        return trimmed.split(',',).map((segment,) => segment.trim(),)
            .filter(Boolean,);
    }
    if (trimmed.length > 0) {
        return [trimmed,];
    }
    return [];
}

/**
 * Whether params need HTTP multipart/string parsing via convert().
 * @param {Object} params flat params
 * @returns {Boolean} true when convert is required
 */
function needsHttpConvert(params,) {
    if (typeof params.fontFormats === 'string') {
        return true;
    }
    if (typeof params.subsets === 'string') {
        return true;
    }
    if (params.anonymize === 'true' || params.anonymize === 'false') {
        return true;
    }
    return false;
}

/**
 * Function to parse parameters of the input request
 * @param {Object} requestBody Parameters passed in request body
 * @returns {Object} Returns parsed request parameters or throw error
 */
function convert(requestBody,) {
    const requestParams = { ...requestBody, };
    try {
        if (requestParams.fontFile && requestParams.fontFile.name) {
            requestParams.fontFile.name = requestParams
                .fontFile.name.trim();
        }
        if (Object.prototype.hasOwnProperty.call(requestBody, 'fontFormats',)) {
            if (requestBody.fontFormats !== '') {
                requestParams.fontFormats = parseFontFormatsField(requestBody.fontFormats,);
            } else {
                delete requestParams.fontFormats;
            }
        }
        if (Object.prototype.hasOwnProperty.call(requestBody, 'subsets',)) {
            if (requestBody.subsets !== '') {
                requestParams.subsets = typeof requestBody.subsets === 'string'
                    ? JSON.parse(requestBody.subsets,)
                    : requestBody.subsets;
            } else {
                delete requestParams.subsets;
            }
        }
        if (Object.prototype.hasOwnProperty.call(requestBody, 'licenceMetadata',)) {
            if (requestBody.licenceMetadata !== '') {
                requestParams.licenceMetadata = requestBody.licenceMetadata;
            } else {
                delete requestParams.licenceMetadata;
            }
        }
        if (Object.prototype.hasOwnProperty.call(requestBody, 'anonymize',)) {
            if (requestBody.anonymize === 'true' || requestBody.anonymize === true) {
                requestParams.anonymize = true;
            } else {
                requestParams.anonymize = false;
            }
        }
        return requestParams;
    } catch (error) {
        throw new commonErrors.Error(errors.ERR_INVALID_ARGS, error,);
    }
}

/**
 * Function to validate the input request
 * @param {Object} params Parameters passed to request body
 * @returns {undefined}
 */
function validate(params,) {
    const supportedFontFormats = wfgConfig.get('supportedWebFontFormats',);
    const supportedSourceType = Object.keys(wfgConfig.get('supportedSourceFontTypes',),);
    const fontFormatsValidator = Joi.array()
        .items(Joi.string().insensitive().lowercase()
            .valid(...supportedFontFormats,),)
        .min(1,)
        .unique()
        .required();

    const queryValidator = Joi.object().keys({
        sourceType: Joi.string().valid(...supportedSourceType,).required(),
    },).required();

    const unicodeRangesValidator = Joi.array().items(Joi.object().keys({
        start: Joi.string().regex(/^[A-Fa-f0-9]/,).min(4,).max(6,)
            .required(),
        end: Joi.string().regex(/^[A-Fa-f0-9]/,).min(4,).max(6,)
            .required(),
    },),).min(1,).unique();

    const mdFiveValidator = Joi.string().regex(/^[A-Fa-f0-9]{32}/,)
        .length(32,).required();

    const anonymizeValidator = Joi.boolean().default(false,);

    const fontFileValidator = Joi.object().keys({
        originalFilename: Joi.string().required(),
        size: Joi.number().min(1,).required(),
    },).unknown(true,).required();

    const fontURLValidator = Joi.string().uri().trim().required();

    const includeOpenTypeValidator = Joi.boolean().default(true,);

    const licenceMetadataValidator = Joi.object().keys().min(1,);

    const lineHeightAdjustmentValidator = Joi.boolean().default(false,);

    const schema = Joi.object().keys({
        query: queryValidator,
        body: Joi.object().keys({
            fontFormats: fontFormatsValidator,
            subsets: Joi.array().items(unicodeRangesValidator,)
                .min(1,).unique(),
            md5: Joi.any(),
            fontFile: Joi.any(),
            fontURL: Joi.any(),
            includeOpenType: includeOpenTypeValidator,
            licenceMetadata: licenceMetadataValidator,
            lineHeightAdjustment: lineHeightAdjustmentValidator,
            anonymize: anonymizeValidator,
        },)
            .when('query', {
                is: {
                    sourceType: 'md5',
                },
                then: Joi.object({
                    md5: mdFiveValidator,
                },),
            },)
            .when('query', {
                is: {
                    sourceType: 'fontFile',
                },
                then: Joi.object({
                    fontFile: fontFileValidator,
                },),
            },)
            .when('query', {
                is: {
                    sourceType: 'fontURL',
                },
                then: Joi.object({
                    fontURL: fontURLValidator,
                },),
            },),
    },);

    const {
        error,
    } = schema.validate(params,);
    if (error != null) {
        throw new commonErrors.Error(errors.ERR_INVALID_ARGS, error,);
    }
}

/**
 * Normalize flat params for validation or generation
 * @param {Object} params flat input params
 * @returns {Object} { sourceType, body, rawParams }
 */
function normalizeFlatParams(params,) {
    const { sourceType, } = params;
    const rawParams = needsHttpConvert(params,) ? convert(params,) : params;
    const body = { ...rawParams, };
    delete body.sourceType;
    return { sourceType, body, rawParams, };
}

/**
 * Joi validate flat programmatic/HTTP params (standalone HTTP layer).
 * @param {Object} params flat params
 * @returns {Object} normalized { sourceType, body, rawParams }
 */
function validateFlatParams(params,) {
    const normalized = normalizeFlatParams(params,);
    validate({
        query: { sourceType: normalized.sourceType, },
        body: normalized.body,
    },);
    return normalized;
}

/**
 * Create wflist based on input request
 * @param {Object} requestBody inputs received through request body
 * @returns {WFList} WFList created
 */
function createWFList(requestBody,) {
    const array = [];
    if (Object.prototype.hasOwnProperty.call(requestBody, 'subsets',)) {
        requestBody.fontFormats.forEach((format,) => {
            requestBody.subsets.forEach((subset,) => {
                array.push({
                    subset,
                    fontFormat: format.toLowerCase(),
                    includeOpenType: requestBody.includeOpenType,
                    licenceMetadata: requestBody.licenceMetadata,
                    lineHeightAdjustment: requestBody.lineHeightAdjustment,
                    anonymize: requestBody.anonymize,
                },);
            },);
        },);
    } else {
        requestBody.fontFormats.forEach((format,) => {
            array.push({
                fontFormat: format.toLowerCase(),
                includeOpenType: requestBody.includeOpenType,
                licenceMetadata: requestBody.licenceMetadata,
                lineHeightAdjustment: requestBody.lineHeightAdjustment,
                anonymize: requestBody.anonymize,
            },);
        },);
    }
    return new WFList().parse(array,);
}

/**
 * Build SourceFont from sourceType and params
 * @param {String} sourceType source type
 * @param {Object} params request params
 * @returns {SourceFont} source font model
 */
function buildSourceFont(sourceType, params,) {
    return new SourceFont().parse({
        type: SourceFont.types[sourceType],
        refVal: params[sourceType],
    },);
}

/**
 * Map WebFontGenerator results to response list
 * @param {Array} objArray generator results
 * @param {Object} options mapping options
 * @returns {Array} mapped results
 */
function mapGenerateResults(objArray, options = {},) {
    const { includeUrls = true, } = options;
    return objArray.map((obj,) => {
        let url;
        if (includeUrls) {
            url = obj.error === null ? obj.url : '';
        }
        return _.omitBy({
            statusCode: obj.error !== null
                ? StatusCodes.UNPROCESSABLE_ENTITY
                : StatusCodes.OK,
            url,
            errorMessage: obj.error !== null ? obj.error.message : '',
            fontFormat: obj.webFont.fontFormat,
            subset: obj.webFont.subset,
            webFontSize: obj.size,
        }, (value, key,) => {
            if (key === 'subset' && (!value || value.length === 0)) {
                return true;
            }
            if (key === 'url' && !includeUrls) {
                return true;
            }
            return false;
        },);
    },);
}

module.exports = {
    getValidationErrorMessage,
    parseFontFormatsField,
    needsHttpConvert,
    normalizeFlatParams,
    validateFlatParams,
    convert,
    validate,
    createWFList,
    buildSourceFont,
    mapGenerateResults,
};
