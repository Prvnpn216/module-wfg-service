const mockError = jest.fn().mockImplementation(
    (message, error,) => ({ message, inner_error: error, }),
);
const mockValidationError = jest.fn().mockImplementation((error,) => error,);
const mockprependCurrentStack = jest.fn().mockImplementation((error,) => error,);
const mockHttpStatusError = jest.fn().mockImplementation((code,) => ({ code, }),);

module.exports = {
    middleware: {
        errorHandler: {},
    },
    Error: mockError,
    ValidationError: mockValidationError,
    prependCurrentStack: mockprependCurrentStack,
    HttpStatusError: mockHttpStatusError,
};
