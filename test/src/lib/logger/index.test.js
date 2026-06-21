const bunyan = require('bunyan',);
const wfgConfig = require('../../../../src/lib/wfgConfig',);

jest.mock('../../../../src/lib/wfgConfig',);
const bunyanLogger = require('../../../../src/lib/logger/index',);

jest.mock('bunyan',);

const mockLoggerConfig = {
    'logger.bunyan.name': 'service-web-font-generator',
    'logger.bunyan.type': 'rotating-file',
    'logger.bunyan.path': 'wfg-logs/logs.log',
    'logger.bunyan.period': '5h',
    'logger.bunyan.count': 3,
};

describe('logger test cases ', () => {
    beforeEach(() => {
        bunyanLogger.resetForTests();
        bunyan.createLogger.mockClear();
        wfgConfig.get.mockImplementation((key,) => mockLoggerConfig[key],);
    },);

    test('get Child logger should have valid params', () => {
        const loggerObject = {
            name: mockLoggerConfig['logger.bunyan.name'],
            serializers: {
                req: bunyan.stdSerializers.req,
                err: bunyan.stdSerializers.err,
            },
            streams: [{
                type: mockLoggerConfig['logger.bunyan.type'],
                path: mockLoggerConfig['logger.bunyan.path'],
                period: mockLoggerConfig['logger.bunyan.period'],
                count: mockLoggerConfig['logger.bunyan.count'],
            },
            ],
        };
        const loggerName = 'myLogger';

        const childObject = {
            context: loggerName,
        };
        const childMock = jest.fn();

        bunyan.createLogger.mockImplementation(jest.fn(),);
        bunyan.createLogger.mockReturnValue({ child: childMock, },);

        bunyanLogger.getChildLogger(loggerName,);

        expect(childMock,).toBeCalledWith(childObject,);
        expect(bunyan.createLogger,).toBeCalledTimes(1,);
        expect(bunyan.createLogger,).toBeCalledWith(loggerObject,);

        bunyanLogger.getChildLogger(loggerName,);
        expect(bunyan.createLogger,).toBeCalledTimes(1,);
        expect(childMock,).toBeCalledTimes(2,);
    },);
},);
