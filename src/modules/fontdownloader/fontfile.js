const fs = require('fs',);
const commonErrors = require('common-errors',);
const errors = require('../../lib/core/errors',);
/**
 * Class Fontfile to download font from a path
 */
class Fontfile {
    /**
     * Download the font from a path
     *
     * @param {Object} formidableFile Formidable file object.
     * https://www.npmjs.com/package/formidable#formidablefile
     * Pass formidable file object as an input.
     * for instance:
     * const form = new formidable.IncomingForm();
     * form.parse(req, (err, fields, files) => {
     *      formidableFile = files.<key>
     * });
     *
     * @returns {ReadStream} readable stream of the font
     */
    static async download(formidableFile,) {
        const fontPath = formidableFile.filepath;
        if (!fontPath) {
            throw new commonErrors.Error(
                errors.ERR_DOWNLOAD_FONT,
                new Error('Invalid font file',),
            );
        }

        return new Promise((resolve, reject,) => {
            const readStream = fs.createReadStream(fontPath,);
            readStream.once('open', () => {
                resolve(readStream,);
            },);
            readStream.once('error', (error,) => {
                reject(new commonErrors.Error(errors.ERR_DOWNLOAD_FONT, error,),);
            },);
        },);
    }
}

module.exports = Fontfile;
