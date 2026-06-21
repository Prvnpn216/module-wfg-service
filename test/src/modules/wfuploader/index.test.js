const awsSDK = require('aws-sdk',);

jest.mock('../../../../src/lib/wfgConfig',);

const commonErrors = require('common-errors',);
const wfgConfig = require('../../../../src/lib/wfgConfig',);
const errors = require('../../../../src/lib/core/errors',);

const mockConfig = {
    S3Details: {
        persistentBucket: 'cachetestBucket',
        tempBucket: 'generaltestBucket',
        expires: 100,
    },
    awsConfig: {
        endpoint: 'testEndPoint',
        region: 'testRegion',
        s3ForcePathStyle: true,
    },
};
wfgConfig.get.mockImplementation((key,) => mockConfig[key],);

const SThreeDetails = wfgConfig.get('S3Details',);
const awsConf = wfgConfig.get('awsConfig',);

const mockSThree = awsSDK.S3();

const uploadParams = {
    Bucket: 'anyBucket',
    Key: 'output.ttf',
    Body: 'abc',
};

const signedURLParams = {
    Bucket: 'anyBucket',
    Key: 'output.ttf',
    Expires: SThreeDetails.expires,
};

const uploadCacheParams = {
    Bucket: SThreeDetails.persistentBucket,
    Key: 'output.ttf',
    Body: 'abc',
};

const uploadGeneralParams = {
    Bucket: SThreeDetails.tempBucket,
    Key: 'output.ttf',
    Body: 'abc',
};

const signedURLCacheParams = {
    Bucket: SThreeDetails.persistentBucket,
    Key: 'output.ttf',
    Expires: SThreeDetails.expires,
};

const signedURLGeneralParams = {
    Bucket: SThreeDetails.tempBucket,
    Key: 'output.ttf',
    Expires: SThreeDetails.expires,
};

const deleteSingleObjectParams = {
    Bucket: SThreeDetails.persistentBucket,
    Key: 'output.ttf',
};

const Wfuploader = require('../../../../src/modules/wfuploader/index',);

describe('Web Font Uploader Module Test Suite', () => {
    describe('Uploader test suits', () => {
        afterEach(() => {
            // process.env.NODE_ENV = 'development';
        },);
        beforeEach(() => {
            // delete process.env.NODE_ENV;
            jest.clearAllMocks();
        },);
        test('Check Wfuploader class creates AWS client per instance', async () => {
            const wfuploader = new Wfuploader();
            const wfuploaderNew = new Wfuploader();
            const mockAWSArgs = {
                s3ForcePathStyle: awsConf.s3ForcePathStyle,
                region: awsConf.region,
                endpoint: awsConf.endpoint,
            };
            expect(wfuploader.sThree_AWS,).toBeDefined();
            expect(wfuploaderNew.sThree_AWS,).toBeDefined();
            expect(awsSDK.S3,).toBeCalledTimes(2,);
            expect(awsSDK.S3,).toBeCalledWith(mockAWSArgs,);
        },);
        test('upload method results successfully', async () => {
            awsSDK.myMocks.uploadPromiseMock.mockReturnValue(Promise.resolve('success',),);
            mockSThree.getSignedUrl.mockImplementation((obj, params, cb,) => { cb(null, 'success',); },);
            const wfuploader = new Wfuploader();
            const returnValue = await wfuploader.upload(uploadParams.Bucket, 'abc', 'output.ttf',);
            expect(mockSThree.upload,).toBeCalledTimes(1,);
            expect(mockSThree.upload,).toBeCalledWith(uploadParams,);
            expect(mockSThree.getSignedUrl,).toBeCalledTimes(1,);
            expect(mockSThree.getSignedUrl,).toBeCalledWith('getObject', signedURLParams, expect.any(Function,),);
            expect(returnValue,).toBe('success',);
        },);

        test('Upload Method should return error if Aws upload method fails', async () => {
            let catchError = null;
            try {
                awsSDK.myMocks.uploadPromiseMock.mockReturnValue(Promise.reject(new Error('error',),),);
                const wfuploader = new Wfuploader();
                await wfuploader.upload(uploadParams.Bucket, 'abc', 'output.ttf',);
            } catch (err) {
                catchError = err;
            }
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(commonErrors.Error,)
                .toBeCalledWith(errors.ERR_UPLOAD_FONT, new Error('error',),);
            expect(mockSThree.upload,).toBeCalledTimes(1,);
            expect(mockSThree.upload,).toBeCalledWith(uploadParams,);
            expect(catchError.inner_error,).toEqual(new Error('error',),);
        },);

        test('Upload Method should return error if Aws getsignedurl fails', async () => {
            let catchError = null;
            try {
                awsSDK.myMocks.uploadPromiseMock.mockReturnValue(Promise.resolve('success',),);
                mockSThree.getSignedUrl.mockImplementation((obj, params, cb,) => { cb(new Error('error',),); },);
                const wfuploader = new Wfuploader();
                await wfuploader.upload(uploadParams.Bucket, 'abc', 'output.ttf',);
            } catch (err) {
                catchError = err;
            }
            expect(mockSThree.upload,).toBeCalledTimes(1,);
            expect(mockSThree.upload,).toBeCalledWith(uploadParams,);
            expect(mockSThree.getSignedUrl,).toBeCalledTimes(1,);
            expect(mockSThree.getSignedUrl,).toBeCalledWith('getObject', signedURLParams, expect.any(Function,),);
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(commonErrors.Error,)
                .toBeCalledWith(errors.ERR_UPLOAD_FONT, new Error('error',),);
            expect(catchError.inner_error,).toEqual(new Error('error',),);
        },);
        test('Cache upload method results successfully', async () => {
            awsSDK.myMocks.uploadPromiseMock.mockReturnValue(Promise.resolve('success',),);
            mockSThree.getSignedUrl.mockImplementation((obj, params, cb,) => { cb(null, 'success',); },);
            const wfuploader = new Wfuploader();
            const returnValue = await wfuploader.persistUpload('abc', 'output.ttf',);
            expect(mockSThree.upload,).toBeCalledTimes(1,);
            expect(mockSThree.upload,).toBeCalledWith(uploadCacheParams,);
            expect(mockSThree.getSignedUrl,).toBeCalledTimes(1,);
            expect(mockSThree.getSignedUrl,).toBeCalledWith('getObject', signedURLCacheParams, expect.any(Function,),);
            expect(returnValue,).toBe('success',);
        },);

        test('Cache Upload should return error if Aws upload method fails', async () => {
            let catchError = null;
            try {
                awsSDK.myMocks.uploadPromiseMock.mockReturnValue(Promise.reject(new Error('error',),),);
                const wfuploader = new Wfuploader();
                await wfuploader.persistUpload('abc', 'output.ttf',);
            } catch (err) {
                catchError = err;
            }
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(commonErrors.Error,)
                .toBeCalledWith(errors.ERR_UPLOAD_FONT, new Error('error',),);
            expect(mockSThree.upload,).toBeCalledTimes(1,);
            expect(mockSThree.upload,).toBeCalledWith(uploadCacheParams,);
            expect(catchError.inner_error,).toEqual(new Error('error',),);
        },);

        test('Cache Upload should return error if Aws getsignedurl fails', async () => {
            let catchError = null;
            try {
                awsSDK.myMocks.uploadPromiseMock.mockReturnValue(Promise.resolve('success',),);
                mockSThree.getSignedUrl.mockImplementation((obj, params, cb,) => { cb(new Error('error',),); },);
                const wfuploader = new Wfuploader();
                await wfuploader.persistUpload('abc', 'output.ttf',);
            } catch (err) {
                catchError = err;
            }
            expect(mockSThree.upload,).toBeCalledTimes(1,);
            expect(mockSThree.upload,).toBeCalledWith(uploadCacheParams,);
            expect(mockSThree.getSignedUrl,).toBeCalledTimes(1,);
            expect(mockSThree.getSignedUrl,).toBeCalledWith('getObject', signedURLCacheParams, expect.any(Function,),);
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(commonErrors.Error,)
                .toBeCalledWith(errors.ERR_UPLOAD_FONT, new Error('error',),);
            expect(catchError.inner_error,).toEqual(new Error('error',),);
        },);
        test('General upload method results successfully', async () => {
            awsSDK.myMocks.uploadPromiseMock.mockReturnValue(Promise.resolve('success',),);
            mockSThree.getSignedUrl.mockImplementation((obj, params, cb,) => { cb(null, 'success',); },);
            const wfuploader = new Wfuploader();
            const returnValue = await wfuploader.tempUpload('abc', 'output.ttf',);
            expect(mockSThree.upload,).toBeCalledTimes(1,);
            expect(mockSThree.upload,).toBeCalledWith(uploadGeneralParams,);
            expect(mockSThree.getSignedUrl,).toBeCalledTimes(1,);
            expect(mockSThree.getSignedUrl,).toBeCalledWith('getObject', signedURLGeneralParams, expect.any(Function,),);
            expect(returnValue,).toBe('success',);
        },);

        test('General Upload should return error if Aws upload method fails', async () => {
            let catchError = null;
            try {
                awsSDK.myMocks.uploadPromiseMock.mockReturnValue(Promise.reject(new Error('error',),),);
                const wfuploader = new Wfuploader();
                await wfuploader.tempUpload('abc', 'output.ttf',);
            } catch (err) {
                catchError = err;
            }
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(commonErrors.Error,)
                .toBeCalledWith(errors.ERR_UPLOAD_FONT, new Error('error',),);
            expect(mockSThree.upload,).toBeCalledTimes(1,);
            expect(mockSThree.upload,).toBeCalledWith(uploadGeneralParams,);
            expect(catchError.inner_error,).toEqual(new Error('error',),);
        },);

        test('General Upload should return error if Aws getsignedurl fails', async () => {
            let catchError = null;
            try {
                awsSDK.myMocks.uploadPromiseMock.mockReturnValue(Promise.resolve('success',),);
                mockSThree.getSignedUrl.mockImplementation((obj, params, cb,) => { cb(new Error('error',),); },);
                const wfuploader = new Wfuploader();
                await wfuploader.tempUpload('abc', 'output.ttf',);
            } catch (err) {
                catchError = err;
            }
            expect(mockSThree.upload,).toBeCalledTimes(1,);
            expect(mockSThree.upload,).toBeCalledWith(uploadGeneralParams,);
            expect(mockSThree.getSignedUrl,).toBeCalledTimes(1,);
            expect(mockSThree.getSignedUrl,).toBeCalledWith('getObject', signedURLGeneralParams, expect.any(Function,),);
            expect(catchError.inner_error,).toEqual(new Error('error',),);
        },);
        test('Delete method results successfully', async () => {
            awsSDK.myMocks.deletePromiseMock.mockReturnValue(Promise.resolve('success',),);
            const wfuploader = new Wfuploader();
            const returnValue = await wfuploader.delete('output.ttf',);
            expect(mockSThree.deleteObject,).toBeCalledTimes(1,);
            expect(mockSThree.deleteObject,)
                .toBeCalledWith(deleteSingleObjectParams,);
            expect(returnValue,).toBe('success',);
        },);

        test('Delete method results error', async () => {
            awsSDK.myMocks.deletePromiseMock.mockReturnValue(Promise.reject(new Error('error',),),);
            const wfuploader = new Wfuploader();
            let catchError = null;
            try {
                await wfuploader.delete('output.ttf',);
            } catch (err) {
                catchError = err;
            }
            expect(commonErrors.Error,).toBeCalledTimes(1,);
            expect(commonErrors.Error,)
                .toBeCalledWith(errors.ERR_DELETE_FONT, new Error('error',),);
            expect(mockSThree.deleteObject,).toBeCalledTimes(1,);
            expect(mockSThree.deleteObject,)
                .toBeCalledWith(deleteSingleObjectParams,);
            expect(catchError.inner_error,).toEqual(new Error('error',),);
        },);
    },);
    describe('generatePreSignedUrl test suits', () => {
        beforeEach(() => {
            jest.clearAllMocks();
        },);

        test('Should return null when web font is not in s3 bucket', async () => {
            // Setting mock values
            const error = new Error();
            error.code = 'NoSuchKey';
            awsSDK.myMocks.headObjectPromiseMock
                .mockRejectedValue(error,);

            // Calling generatePreSignedUrl function
            const wfuploader = new Wfuploader();
            const presignedUrl = await wfuploader.generatePreSignedUrl('wfkey',);

            // validating result and mock calls
            expect(presignedUrl,).toBe(null,);
            expect(mockSThree.headObject,).toBeCalledTimes(1,);
            expect(mockSThree.headObject,).toBeCalledWith({
                Bucket: 'cachetestBucket',
                Key: 'wfkey',
            },);
            expect(awsSDK.myMocks.headObjectPromiseMock,).toBeCalledTimes(1,);
        },);
        test('Should return null when headObject returns NotFound', async () => {
            const error = new Error();
            error.code = 'NotFound';
            awsSDK.myMocks.headObjectPromiseMock
                .mockRejectedValue(error,);

            const wfuploader = new Wfuploader();
            const presignedUrl = await wfuploader.generatePreSignedUrl('wfkey',);

            expect(presignedUrl,).toBe(null,);
            expect(mockSThree.headObject,).toBeCalledTimes(1,);
        },);
        test('Should throw error when headObject throws any error other than with code NoSuchKey', async () => {
            // Setting mock values
            const err = new Error('s3 bucket error',);
            err.code = 'NoSuchBucket';
            awsSDK.myMocks.headObjectPromiseMock
                .mockRejectedValue(err,);

            // Calling generatePreSignedUrl function
            const wfuploader = new Wfuploader();
            try {
                await wfuploader.generatePreSignedUrl('wfkey',);
            } catch (error) {
                // validating result and mock calls
                expect(mockSThree.headObject,).toBeCalledTimes(1,);
                expect(mockSThree.headObject,).toBeCalledWith({
                    Bucket: 'cachetestBucket',
                    Key: 'wfkey',
                },);
                expect(awsSDK.myMocks.headObjectPromiseMock,).toBeCalledTimes(1,);
                expect(commonErrors.Error,).toBeCalledTimes(1,);
                expect(commonErrors.Error,)
                    .toBeCalledWith(errors.ERR_GENERATE_PRESIGNED_URL, err,);
                expect(error.inner_error.code,).toBe('NoSuchBucket',);
            }
        },);
        test('Should throw error when web font is there in s3 bucket but could not generate presigned url', async () => {
            // Setting mock values
            awsSDK.myMocks.headObjectPromiseMock
                .mockResolvedValue({},);
            const err = new Error('presignedurl error',);
            mockSThree.getSignedUrl
                .mockImplementation((obj, params, cb,) => { cb(err,); },);
            const wfuploader = new Wfuploader();

            // Calling generatePreSignedUrl function
            try {
                await wfuploader.generatePreSignedUrl('wfkey',);
            } catch (error) {
                // validating result and mock calls
                expect(mockSThree.headObject,).toBeCalledTimes(1,);
                expect(mockSThree.headObject,).toBeCalledWith({
                    Bucket: 'cachetestBucket',
                    Key: 'wfkey',
                },);
                expect(awsSDK.myMocks.headObjectPromiseMock,).toBeCalledTimes(1,);
                expect(commonErrors.Error,).toBeCalledTimes(1,);
                expect(commonErrors.Error,)
                    .toBeCalledWith(errors.ERR_GENERATE_PRESIGNED_URL, err,);
                expect(error.inner_error,).toStrictEqual(err,);
            }
        },);

        test('Should return presigned url with size of when web font is there in s3 bucket', async () => {
            // Setting mock values
            const responseObject = { ContentLength: 10, };
            awsSDK.myMocks.headObjectPromiseMock
                .mockResolvedValue(responseObject,);
            mockSThree.getSignedUrl.mockImplementation((obj, params, cb,) => { cb(null, 'http://dummy-presigned-url/test.woff',); },);

            // Calling generatePreSignedUrl function
            const wfuploader = new Wfuploader();
            const { preSignedUrl, size, } = await wfuploader.generatePreSignedUrl('wfkey',);

            // validating result and mock calls
            expect(preSignedUrl,).toBe('http://dummy-presigned-url/test.woff',);
            expect(size,).toBe(responseObject.ContentLength,);
            expect(mockSThree.headObject,).toBeCalledTimes(1,);
            expect(mockSThree.headObject,).toBeCalledWith({
                Bucket: 'cachetestBucket',
                Key: 'wfkey',
            },);
            expect(mockSThree.getSignedUrl,).toBeCalledTimes(1,);
            expect(mockSThree.getSignedUrl,).toBeCalledWith('getObject', {
                Bucket: 'cachetestBucket',
                Key: 'wfkey',
                Expires: 100,
            }, expect.any(Function,),);
            expect(awsSDK.myMocks.headObjectPromiseMock,).toBeCalledTimes(1,);
        },);
    },);
    describe('batchGeneratePreSignedUrlsForExistingKeys test suits', () => {
        const prefix = 'release_1.1.9/md5refVal/';
        const keyA = `${prefix}a.woff`;
        const keyB = `${prefix}b.woff`;

        beforeEach(() => {
            jest.clearAllMocks();
        },);

        test('returns empty map for empty fullKeys', async () => {
            const wfuploader = new Wfuploader();
            const out = await wfuploader.batchGeneratePreSignedUrlsForExistingKeys(prefix, [],);
            expect(out.size,).toBe(0,);
            expect(mockSThree.listObjectsV2,).not.toBeCalled();
        },);

        test('returns presigned entries for keys returned by listObjectsV2', async () => {
            awsSDK.myMocks.listObjectsV2PromiseMock.mockResolvedValue({
                Contents: [
                    { Key: keyA, Size: 100, },
                    { Key: keyB, Size: 200, },
                ],
                IsTruncated: false,
            },);
            mockSThree.getSignedUrl.mockImplementation((obj, params, cb,) => {
                cb(null, `url-for-${params.Key}`,);
            },);
            const wfuploader = new Wfuploader();
            const out = await wfuploader.batchGeneratePreSignedUrlsForExistingKeys(prefix, [keyA, keyB,],);

            expect(mockSThree.listObjectsV2,).toBeCalledTimes(1,);
            expect(mockSThree.listObjectsV2,).toHaveBeenCalledWith({
                Bucket: 'cachetestBucket',
                Prefix: prefix,
                ContinuationToken: undefined,
            },);
            expect(out.get(keyA,),).toEqual({ preSignedUrl: `url-for-${keyA}`, size: 100, },);
            expect(out.get(keyB,),).toEqual({ preSignedUrl: `url-for-${keyB}`, size: 200, },);
        },);

        test('paginates listObjectsV2 until all needed keys are found', async () => {
            awsSDK.myMocks.listObjectsV2PromiseMock
                .mockResolvedValueOnce({
                    Contents: [{ Key: 'other', Size: 1, },],
                    IsTruncated: true,
                    NextContinuationToken: 'tok1',
                },)
                .mockResolvedValueOnce({
                    Contents: [{ Key: keyA, Size: 50, },],
                    IsTruncated: false,
                },);
            mockSThree.getSignedUrl.mockImplementation((obj, params, cb,) => {
                cb(null, 'signed',);
            },);
            const wfuploader = new Wfuploader();
            const out = await wfuploader.batchGeneratePreSignedUrlsForExistingKeys(prefix, [keyA,],);

            expect(awsSDK.myMocks.listObjectsV2PromiseMock,).toBeCalledTimes(2,);
            expect(out.get(keyA,),).toEqual({ preSignedUrl: 'signed', size: 50, },);
        },);

        test('throws when listObjectsV2 fails', async () => {
            const err = new Error('list fail',);
            awsSDK.myMocks.listObjectsV2PromiseMock.mockRejectedValue(err,);
            const wfuploader = new Wfuploader();
            let caught = false;
            try {
                await wfuploader.batchGeneratePreSignedUrlsForExistingKeys(prefix, [keyA,],);
            } catch (error) {
                caught = true;
                expect(commonErrors.Error,).toBeCalledWith(errors.ERR_GENERATE_PRESIGNED_URL, err,);
                expect(error.message,).toBe(errors.ERR_GENERATE_PRESIGNED_URL,);
                expect(error.inner_error,).toBe(err,);
            }
            expect(caught,).toBe(true,);
        },);
    },);
},);
