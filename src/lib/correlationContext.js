const { AsyncLocalStorage, } = require('async_hooks',);

const storage = new AsyncLocalStorage();

/**
 * Run fn with correlationId available to analytics for the async scope.
 * @param {String} correlationId correlation id from host application
 * @param {Function} fn async function to run
 * @returns {Promise<*>} result of fn
 */
function runWithCorrelationId(correlationId, fn,) {
    if (!correlationId) {
        return fn();
    }
    return storage.run({ correlationId, }, fn,);
}

/**
 * Get correlation id from async context if set.
 * @returns {String|undefined} correlation id
 */
function getCorrelationId() {
    return storage.getStore()?.correlationId;
}

/**
 * Merge x-correlation-id from async context when missing on req.headers.
 * @param {Object} req request-like object
 * @returns {Object} enriched request object
 */
function enrichAnalyticsReq(req = {},) {
    const headers = { ...(req.headers || {}), };
    if (!headers['x-correlation-id']) {
        const correlationId = getCorrelationId();
        if (correlationId) {
            headers['x-correlation-id'] = correlationId;
        }
    }
    return {
        ...req,
        headers,
    };
}

module.exports = {
    runWithCorrelationId,
    getCorrelationId,
    enrichAnalyticsReq,
};
