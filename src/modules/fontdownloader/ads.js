const commonErrors = require('common-errors',);
const wfgConfig = require('../../lib/wfgConfig',);
const urlDownload = require('./url',);
const errors = require('../../lib/core/errors',);

/**
 * Class FontDownloader to download font from ADS
 */
class Ads {
    /**
     * Download the font from ADS
     *
     * @param {String} mdFive MD5 of the font to be downloaded
     *
     * @returns {PassThrough} passthrough stream of the font
     */
    static async download(mdFive,) {
        if (!mdFive) {
            throw new commonErrors.Error(
                errors.ERR_DOWNLOAD_FONT,
                new Error('Invalid MD5 or MD5 does not exist.',),
            );
        }
        const fontDownloadUrl = `${wfgConfig.get('webfontmaster.fontDownloadBaseUri',)}/${mdFive}`;
        // get stream
        return urlDownload
            .download(fontDownloadUrl, { downloadSource: 'wfm', },);
    }
}

module.exports = Ads;
