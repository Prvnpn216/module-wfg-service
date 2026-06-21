const fs = require('fs',);
const path = require('path',);
const commonErrors = require('common-errors',);
const SourceFont = require('../../lib/datamodels/source',);
const errors = require('../../lib/core/errors',);
const { ensureWritableDirectory, } = require('../../lib/ensureWritablePath',);
const adsDownloader = require('./ads',);
const fileDownloader = require('./fontfile',);
const urlDownloader = require('./url',);

const downloadModule = {
    [SourceFont.types.md5]: adsDownloader,
    [SourceFont.types.fontURL]: urlDownloader,
    [SourceFont.types.fontFile]: fileDownloader,
};

/**
 * Class FontDownloader to download font
 */
class FontDownloader {
    /**
     * Download the font
     *
     * @param {SourceFont} sourceFont Source font to be downloaded
     * @param {String} outPath path including file name at
     *                          which downloaded font should be saved
     *
     * @returns {Error} Returns null if sucess,
     *                  error object (if any error occured)
     */
    static async download(sourceFont, outPath,) {
        ensureWritableDirectory(path.dirname(outPath,),);
        const dest = fs.createWriteStream(outPath,);
        let source;
        try {
            source = await downloadModule[sourceFont.type]
                .download(sourceFont.refVal,);
        } catch (error) {
            if (error.message === errors.ERR_WFM_DOWNLOAD
                || error.message === errors.ERR_DOWNLOAD_FONT
                || error.message === errors.ERR_OUTDIR_NOT_WRITABLE) {
                throw error;
            }
            throw new commonErrors.Error(errors.ERR_DOWNLOAD_FONT, error,);
        }
        source.pipe(dest,);
        return new Promise((resolve, reject,) => {
            source.once('error', (err,) => {
                reject(new commonErrors.Error(errors.ERR_DOWNLOAD_FONT, err,),);
            },);
            dest.once('error', (err,) => {
                reject(new commonErrors.Error(errors.ERR_OUTDIR_NOT_WRITABLE, err,),);
            },);
            dest.once('finish', () => {
                resolve(null,);
            },);
        },);
    }
}

module.exports = FontDownloader;
