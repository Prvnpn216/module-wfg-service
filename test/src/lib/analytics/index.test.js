const logger = require('../../../../src/lib/logger',);

jest.mock('../../../../src/lib/logger',);
const mockedLogger = {
    info: jest.fn(),
    error: jest.fn(),
};
logger.getChildLogger = jest.fn();
logger.getChildLogger.mockReturnValue(mockedLogger,);
const Analytics = require('../../../../src/lib/analytics/index',);

describe('Analytics Test Suite', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        logger.getChildLogger.mockReturnValue(mockedLogger,);
    },);

    test('it should correctly call info method', () => {
        const req = {
            headers: {
                'x-request-id': '123',
                'x-correlation-id': '12323',
            },
        };
        const json = {
            a: 'test',
            b: 'test1',
            c: [
                '1', '2',
            ],
            d: [
                1, 2,
            ],
            e: {
                ea: '1',
            },
        };
        Analytics.logInfo(req, json,);
        expect(mockedLogger.info,).toHaveBeenCalledTimes(1,);
        expect(mockedLogger.info,).toHaveBeenCalledWith({
            requestId: req.headers['x-request-id'],
            correlationId: req.headers['x-correlation-id'],
            a: json.a,
            b: json.b,
            c: JSON.stringify(json.c,),
            d: JSON.stringify(json.d,),
            e: JSON.stringify(json.e,),
        },);
    },);
    test('it return if error is null', () => {
        Analytics.logError(null, { error: null, },);
        Analytics.logError(null, null,);
        expect(mockedLogger.error,).toHaveBeenCalledTimes(0,);
    },);
    test('it should correctly call error method', () => {
        const error = {
            message: 'Invalid param(s)',
            stack: '',
            name: 'Error',
        };
        const req = {
            headers: {
                'x-request-id': '123',
                'x-correlation-id': '12323',
            },
            body: {
                a: 'test',
                b: 'test1',
                c: [
                    '1', '2',
                ],
                d: [
                    1, 2,
                ],
                e: {
                    ea: '1',
                },
            },
            query: {
                x: 'query',
                y: { ya: 'query', },
            },
        };
        Analytics.logError(req, { error, },);
        expect(mockedLogger.error,).toHaveBeenCalledTimes(1,);
        expect(mockedLogger.error,).toHaveBeenCalledWith({
            errorMessage: error.message,
            errorStack: error.stack,
            errorName: error.name,
            requestId: req.headers['x-request-id'],
            correlationId: req.headers['x-correlation-id'],
            a: req.body.a,
            b: req.body.b,
            c: JSON.stringify(req.body.c,),
            d: JSON.stringify(req.body.d,),
            e: JSON.stringify(req.body.e,),
            x: req.query.x,
            y: JSON.stringify(req.query.y,),
        },);
    },);

    test('it should return error, if message is not a simple string', () => {
        const error = {
            message: {
                description: 'Description',
                message: 'message',
            },
            stack: '',
            name: 'Error',
        };
        const innerError = {
            message: 'Inner Error',
            stack: 'Inner Stack',
        };
        const req = {
            headers: {
                'x-request-id': '123',
                'x-correlation-id': '12323',
            },
            body: {
            },
            query: {
            },
        };
        Analytics.logError(req, { error, innerError, },);
        expect(mockedLogger.error,).toHaveBeenCalledTimes(1,);
        expect(mockedLogger.error,).toHaveBeenCalledWith({
            innerError: JSON.stringify(innerError,),
            errorMessage: JSON.stringify(error.message,),
            errorStack: error.stack,
            errorName: error.name,
            requestId: req.headers['x-request-id'],
            correlationId: req.headers['x-correlation-id'],
        },);
    },);
},);
