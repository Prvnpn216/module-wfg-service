const mockEnsureDir = jest.fn();
const mockRemove = jest.fn();
const mockCreateReadStream = jest.fn();
const mockStatFunction = jest.fn();
module.exports = {
    ensureDir: mockEnsureDir,
    remove: mockRemove,
    createReadStream: mockCreateReadStream,
    stat: mockStatFunction,
};
