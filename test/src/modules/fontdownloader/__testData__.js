const mockLog = jest.fn();
const mockError = jest.fn();

module.exports = {
    testConfigData: {
        'webfontmaster.fontDownloadBaseUri': 'https://webfontmaster-test.monotype.com/v2',
    },
    logInfo: mockLog,
    logError: mockError,
};
