const mockConvertSubset = jest.fn();
const mockLibFont = jest.fn(() => ({
    convertSubset: mockConvertSubset,
}),);
module.exports = mockLibFont;
