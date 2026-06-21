const mockGenerate = jest.fn();
module.exports = jest.fn(() => ({
    generate: mockGenerate,
}),);
