const mockedError = {
    error: jest.fn(),
};
const mockGetChildLogger = jest.fn();
mockGetChildLogger.mockReturnValue(mockedError,);
module.exports = {
    getChildLogger: mockGetChildLogger,
    mockedError,
};
