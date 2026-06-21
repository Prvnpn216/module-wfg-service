const uploadPromiseMock = jest.fn();
const deletePromiseMock = jest.fn();
const headObjectPromiseMock = jest.fn();
const listObjectsV2PromiseMock = jest.fn();

const uploadMock = jest.fn(() => ({
    promise: uploadPromiseMock,
}),);

const getSignedUrlMock = jest.fn();

const deleteObjectMock = jest.fn(() => ({
    promise: deletePromiseMock,
}),);

const headObjectMock = jest.fn(() => ({
    promise: headObjectPromiseMock,
}),);

const listObjectsV2Mock = jest.fn(() => ({
    promise: listObjectsV2PromiseMock,
}),);

const mockSThree = jest.fn(() => ({
    upload: uploadMock,
    getSignedUrl: getSignedUrlMock,
    deleteObject: deleteObjectMock,
    headObject: headObjectMock,
    listObjectsV2: listObjectsV2Mock,
}),);

module.exports = {
    S3: mockSThree,
    myMocks: {
        uploadPromiseMock,
        deletePromiseMock,
        headObjectPromiseMock,
        listObjectsV2PromiseMock,
    },
};
