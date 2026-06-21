const mockCreateWriteStream = jest.fn();
const mockCreateReadStream = jest.fn();
module.exports = {
    createWriteStream: mockCreateWriteStream,
    createReadStream: mockCreateReadStream,
};
