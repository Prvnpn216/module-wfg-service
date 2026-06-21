const stream = require('stream',);

const axios = require('axios',);
const commonErrors = require('common-errors',);
const errors = require('../../lib/core/errors',);
const Analytics = require('../../lib/analytics',);

/**
 * Build inner error for download failures.
 * @param {String} fontUrl font url
 * @param {Error} error original error
 * @param {Number|undefined} status HTTP status
 * @returns {Error} inner error
 */
function buildDownloadInnerError(fontUrl, error, status,) {
    const statusPart = status ? ` status: ${status}` : '';
    const codePart = error && error.code ? ` (${error.code})` : '';
    const innerError = new Error(`Failed to download font from ${fontUrl}${statusPart}${codePart}`,);
    innerError.downloadUrl = fontUrl;
    return innerError;
}

/**
 * Resolve error code for download failures.
 * @param {String} downloadSource download source type
 * @returns {String} error code
 */
function getDownloadErrorCode(downloadSource,) {
    return downloadSource === 'wfm'
        ? errors.ERR_WFM_DOWNLOAD
        : errors.ERR_DOWNLOAD_FONT;
}

/**
* Class Url to download a file using font url.
*/
class Url {
    /**
     * Download the font form the specified url.
     *
     * @param {String} fontUrl url of the font to be downloaded
     * @param {Object} options download options
     * @param {String} options.downloadSource download source label
     *
     * @returns {PassThrough} PassThrough stream of the font
     */
    static async download(fontUrl, options = {},) {
        const downloadSource = options.downloadSource || 'url';
        if (!fontUrl) {
            throw new commonErrors.Error(
                errors.ERR_DOWNLOAD_FONT,
                new Error('Invalid font url or font url does not exist.',),
            );
        }
        return new Promise((resolve, reject,) => {
            const streamPassThrough = stream.PassThrough();
            axios.get(fontUrl, {
                responseType: 'stream',
                headers: {
                    'consumer-id': 'wfg',
                },
            },)
                .then((response,) => {
                    const { headers, } = response;
                    if (response.status === 200) {
                        const req = {};
                        Analytics.logInfo(req, {
                            fontUrl,
                            fontFrom: headers['x-font-from'],
                        },);
                        response.data.pipe(streamPassThrough,);
                        resolve(streamPassThrough,);
                    } else {
                        reject(new commonErrors.Error(
                            getDownloadErrorCode(downloadSource,),
                            buildDownloadInnerError(fontUrl, new Error(response.statusText,), response.status,),
                        ),);
                    }
                },)
                .catch((error,) => {
                    const status = error && error.response ? error.response.status : undefined;
                    reject(new commonErrors.Error(
                        getDownloadErrorCode(downloadSource,),
                        buildDownloadInnerError(fontUrl, error, status,),
                    ),);
                },);
        },);
    }
}

module.exports = Url;
