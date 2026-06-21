const mockPromisify = jest.fn((obj,) => obj,);
module.exports = {
    promisify: mockPromisify,
};
