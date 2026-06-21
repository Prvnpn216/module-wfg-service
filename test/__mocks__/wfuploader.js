const mockPersistUpload = jest.fn();
const mockTempUpload = jest.fn();
const mockGeneratePreSignedUrl = jest.fn();
const mockBatchGeneratePreSignedUrlsForExistingKeys = jest.fn();

const mockWFUploader = jest.fn(() => ({
    persistUpload: mockPersistUpload,
    tempUpload: mockTempUpload,
    generatePreSignedUrl: mockGeneratePreSignedUrl,
    batchGeneratePreSignedUrlsForExistingKeys: mockBatchGeneratePreSignedUrlsForExistingKeys,
}),);

module.exports = mockWFUploader;
