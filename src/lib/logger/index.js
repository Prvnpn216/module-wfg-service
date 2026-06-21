const bunyan = require('bunyan',);
const wfgConfig = require('../wfgConfig',);

let logger = null;

/**
    * Get a logger with specified name
    * @param {any} name - name
    * @returns {undefined} - undefined
    */
const getChildLogger = (name,) => {
    if (logger === null) {
        const logPath = wfgConfig.get('logger.bunyan.path',);
        logger = bunyan.createLogger({
            name: wfgConfig.get('logger.bunyan.name',),
            serializers: {
                req: bunyan.stdSerializers.req,
                err: bunyan.stdSerializers.err,
            },
            streams: [{
                type: wfgConfig.get('logger.bunyan.type',),
                path: logPath,
                period: wfgConfig.get('logger.bunyan.period',),
                count: wfgConfig.get('logger.bunyan.count',),
            },
            ],
        },);
    }
    return logger.child({
        context: name,
    },);
};

module.exports = {
    getChildLogger,
    resetForTests: () => {
        logger = null;
    },
};
