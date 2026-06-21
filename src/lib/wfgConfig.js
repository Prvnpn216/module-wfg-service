const _ = require('lodash',);

const defaults = require('../../config/default',);

let merged = _.cloneDeep(defaults,);

/**
 * Deep-merge source into target
 * @param {Object} target target object
 * @param {Object} source source object
 * @returns {Object} merged target
 */
function deepMerge(target, source,) {
    if (!source) {
        return target;
    }
    return _.mergeWith(target, source, (objValue, srcValue,) => {
        if (Array.isArray(objValue,) && Array.isArray(srcValue,)) {
            return srcValue;
        }
        return undefined;
    },);
}

/**
 * Resolve dot-notation path on an object
 * @param {Object} obj config object
 * @param {String} dotPath dot path
 * @returns {*} value at path
 */
function getByPath(obj, dotPath,) {
    return dotPath.split('.',).reduce(
        (acc, key,) => (acc != null ? acc[key] : undefined),
        obj,
    );
}

/**
 * Load vendor defaults and reset merged config
 * @returns {undefined}
 */
function reset() {
    merged = _.cloneDeep(defaults,);
}

/**
 * Merge initWfg options into vendor config
 * @param {Object} options initWfg options
 * @returns {undefined}
 */
function setOptions(options = {},) {
    reset();

    if (options.S3Details) {
        deepMerge(merged, { S3Details: options.S3Details, },);
    }

    if (options.awsConfig) {
        deepMerge(merged, { awsConfig: options.awsConfig, },);
    }

    if (options.wfmBaseUrl) {
        merged.webfontmaster = {
            fontDownloadBaseUri: `${options.wfmBaseUrl}/font`,
            healthApiUri: `${options.wfmBaseUrl}/health`,
        };
    }

    const logging = options.logging || {};
    const logDir = logging.logDir || '.';
    merged.logger = merged.logger || {};
    merged.logger.bunyan = merged.logger.bunyan || {};
    merged.logger.bunyan.name = 'service-web-font-generator';
    merged.logger.bunyan.path = `${logDir}/logs.log`;
    if (logging.period) {
        merged.logger.bunyan.period = logging.period;
    }
    if (logging.count !== undefined && logging.count !== null && logging.count !== '') {
        merged.logger.bunyan.count = parseInt(logging.count, 10,);
    }

    if (options.env) {
        merged.env = options.env;
        merged.swagger = merged.swagger || {};
        merged.swagger.serverURL = `${options.env.host}:${options.env.port}`;
    }

    if (options.enableSwagger !== undefined) {
        merged.enableSwagger = options.enableSwagger;
    }

    if (options.outDir) {
        merged.outDir = options.outDir;
    }
}

/**
 * Get config value by dot path
 * @param {String} dotPath config key path
 * @returns {*} config value
 */
function get(dotPath,) {
    return getByPath(merged, dotPath,);
}

module.exports = {
    setOptions,
    get,
    reset,
};
