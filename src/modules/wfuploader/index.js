const AWS = require('aws-sdk',);
const commonErrors = require('common-errors',);
const wfgConfig = require('../../lib/wfgConfig',);
const errors = require('../../lib/core/errors',);

/**
 * Returns S3 details from wfgConfig.
 * @returns {Object} S3 details from wfgConfig
 */
// eslint-disable-next-line id-match
const getS3Details = () => wfgConfig.get('S3Details',);

/**
 * Returns AWS config from wfgConfig.
 * @returns {Object} AWS config from wfgConfig
 */
const getAwsConf = () => wfgConfig.get('awsConfig',);

/**
 * Class WFUploader to upload web fonts to S3
 */
class WFUploader {
    /**
     * Constructor
     *
     * AWS S3 Constructor with required defined values
     *
     * promisifying getSignedUrl method explicitly
     *
     */
    constructor() {
        this.sThree_AWS = new AWS.S3(getAwsConf(),);
    }

    /**
     * Promosified Get Signed URL
     * @param {Object} params Params
     * @returns {Promise} Promise
     */
    getSignedUrl(params,) {
        return new Promise((resolve, reject,) => {
            this.sThree_AWS
                .getSignedUrl('getObject', params, (err, url,) => {
                    if (err) {
                        reject(err,);
                    } else {
                        resolve(url,);
                    }
                },);
        },);
    }

    /**
     * Generates a presigned URL for an object already in the persistent bucket.
     * Uses `headObject` for existence and `ContentLength` only (metadata), not
     * `getObject`, which would download the full body into memory.
     *
     * @param {String} key key
     * @returns {Promise<Object|null>} Presigned URL and size, or null if missing
     * @memberof WFUploader
     */
    async generatePreSignedUrl(key,) {
        const headObjectParams = {
            Bucket: getS3Details().persistentBucket,
            Key: key,
        };
        const presignedURLParams = {
            Bucket: getS3Details().persistentBucket,
            Key: key,
            Expires: getS3Details().expires,
        };
        let err = null;
        try {
            const { ContentLength, } = await this.sThree_AWS
                .headObject(headObjectParams,).promise();
            const preSignedUrl = await this
                .getSignedUrl(presignedURLParams,);
            return { preSignedUrl, size: ContentLength, };
        } catch (error) {
            err = error;
        }
        if (err && err.code !== 'NoSuchKey' && err.code !== 'NotFound') {
            throw new commonErrors
                .Error(errors.ERR_GENERATE_PRESIGNED_URL, err,);
        }
        return null;
    }

    /**
     * Lists objects under a prefix (paginating until all requested keys are
     * found or the prefix is exhausted), then builds presigned URLs only for
     * keys that appear in the listing. Uses metadata from list (`Size`); does
     * not download object bodies (unlike getObject().promise()).
     *
     * @param {String} prefix S3 key prefix, e.g. `${folder}/${refVal}/`
     * @param {Array<String>} fullKeys Full object keys to resolve
     * @returns {Promise<Map>} Map from key to `{ preSignedUrl, size }` for keys that exist
     */
    async batchGeneratePreSignedUrlsForExistingKeys(prefix, fullKeys,) {
        if (!fullKeys.length) {
            return new Map();
        }
        const needed = new Set(fullKeys,);
        const sizeByKey = new Map();

        const fetchAndMergePage = async (continuationToken,) => {
            const res = await this.sThree_AWS.listObjectsV2({
                Bucket: getS3Details().persistentBucket,
                Prefix: prefix,
                ContinuationToken: continuationToken,
            },).promise();
            const contents = res.Contents || [];
            contents.forEach((obj,) => {
                if (needed.has(obj.Key,)) {
                    sizeByKey.set(obj.Key, obj.Size,);
                }
            },);
            if (sizeByKey.size < needed.size && res.IsTruncated && res.NextContinuationToken) {
                await fetchAndMergePage(res.NextContinuationToken,);
            }
        };

        try {
            await fetchAndMergePage(undefined,);
        } catch (error) {
            throw new commonErrors
                .Error(errors.ERR_GENERATE_PRESIGNED_URL, error,);
        }

        const presignedURLParamsBase = {
            Bucket: getS3Details().persistentBucket,
            Expires: getS3Details().expires,
        };
        const keysWithSize = [...needed,].filter((key,) => sizeByKey.has(key,),);

        let signedPairs;
        try {
            signedPairs = await Promise.all(
                keysWithSize.map(async (key,) => {
                    const size = sizeByKey.get(key,);
                    const preSignedUrl = await this.getSignedUrl({
                        ...presignedURLParamsBase,
                        Key: key,
                    },);
                    return { key, preSignedUrl, size, };
                },),
            );
        } catch (error) {
            throw new commonErrors
                .Error(errors.ERR_GENERATE_PRESIGNED_URL, error,);
        }

        const out = new Map();
        signedPairs.forEach(({ key, preSignedUrl, size, },) => {
            out.set(key, { preSignedUrl, size, },);
        },);
        return out;
    }

    /**
     * Upload the font to S3
     *
     * @param {String} bucket S3 Bucket in which have to upload
     *
     * @param {ReadableStream} fontStream Font stream which needs to be uploaded
     *
     * @param {String} key Unique key for every Font stream
     *
     * @returns {URL} S3 url where the font is uploaded
     */
    async upload(bucket, fontStream, key,) {
        try {
            const params = {
                Bucket: bucket,
                Key: key,
                Body: fontStream,
            };
            await this.sThree_AWS.upload(params,).promise();
            const paramsURL = {
                Bucket: bucket,
                Key: key,
                Expires: getS3Details().expires,
            };
            const preSignedUrl = await this.getSignedUrl(paramsURL,);
            return preSignedUrl;
        } catch (error) {
            throw new commonErrors.Error(errors.ERR_UPLOAD_FONT, error,);
        }
    }

    /**
     * Upload the font to S3 Cache Bucket
     *
     * @param {ReadableStream} fontStream Font stream which needs to be uploaded
     *
     * @param {String} key Unique key for every Font stream
     *
     * @returns {URL} S3 url where the font is uploaded
     */
    async persistUpload(fontStream, key,) {
        const result = await this.upload(getS3Details().persistentBucket, fontStream, key,);
        return result;
    }

    /**
     * Upload the font to S3 General Bucket
     *
     * @param {ReadableStream} fontStream Font stream which needs to be uploaded
     *
     * @param {String} key Unique key for every Font stream
     *
     * @returns {URL} S3 url where the font is uploaded
     */
    async tempUpload(fontStream, key,) {
        const result = await this.upload(getS3Details().tempBucket, fontStream, key,);
        return result;
    }

    /**
     * delete Object based on key in S3 Cache bucket
     *
     * @param {String} key Unique key for every Font stream
     *
     * @returns {Object} deleted Single Object based on provided Key
     */
    async delete(key,) {
        try {
            const params = {
                Bucket: getS3Details().persistentBucket,
                Key: key,
            };
            const res = await this.sThree_AWS.deleteObject(params,).promise();
            return res;
        } catch (err) {
            throw new commonErrors.Error(errors.ERR_DELETE_FONT, err,);
        }
    }
}

module.exports = WFUploader;
