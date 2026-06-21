const sha = require('sha256',);
const SourceFont = require('../../lib/datamodels/source',);
/**
 * Class WFKey to create unique key for given web font
 */
class WFKey {
    /**
     * Get key for a WebFont
     *
     * @param {WebFont} webFont WebFont for which key is to be created
     * @param {SourceFont} sourceFont is the md5 value of the font
     * @returns {String} key
     */
    static getKey(webFont, sourceFont,) {
        let uniqueVal = sourceFont.refVal;
        if (sourceFont.type === SourceFont.types.fontFile) {
            uniqueVal = sourceFont.refVal.path;
        }
        const shaValue = sha(
            webFont.fontFormat
            + webFont.subset.map((obj,) => JSON.stringify(obj,),).join(',',)
            + uniqueVal
            + webFont.includeOpenType
            + webFont.lineHeightAdjustment
            + webFont.anonymize,
        );
        return shaValue;
    }
}

module.exports = WFKey;
