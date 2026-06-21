const commonErrors = require('common-errors',);
const path = require('path',);
const uuid = require('uuid',);
const fsExtra = require('fs-extra',);
const LibFont = require('@monotype/module-wfs-subsetter',);
const wfgConfig = require('../../lib/wfgConfig',);
const SourceFont = require('../../lib/datamodels/source',);
const errors = require('../../lib/core/errors',);
const { ensureWritableDirectory, } = require('../../lib/ensureWritablePath',);
const FontDownloader = require('../fontdownloader',);
const WFUploader = require('../wfuploader',);
const WFKey = require('../wfkey',);

/**
 * Web Font Generator
 */
class WebFontGenerator {
    /**
     * Constructor
     * @param {SourceFont} sourceFont object containing
     *                                properties about source of font
     * @param {WFList} wfList an object of WFList
     *
     * @param {Boolean} anonymize whether to anonymize the font
     *
     */
    constructor(sourceFont, wfList,) {
        this.wfList = wfList;
        this.sourceFont = sourceFont;
        this.outDir = path.join(wfgConfig.get('outDir',), uuid.v1(),);
        this.sourceFontPath = path.join(this.outDir, 'sourceFont',);
        this.wfUploader = new WFUploader();
        if (wfList.length > 0 && wfList[0]?.anonymize !== undefined) {
            this.anonymize = wfList[0].anonymize;
        } else {
            this.anonymize = false;
        }
        const uploadModules = {
            [SourceFont.types.md5]: this.wfUploader.persistUpload,
            [SourceFont.types.fontFile]: this.wfUploader.tempUpload,
            [SourceFont.types.fontURL]: this.wfUploader.tempUpload,
        };
        this.uploadModule = uploadModules[this.sourceFont.type]
            .bind(this.wfUploader,);
        this.processedList = [];
        this.wfList.forEach((webFont,) => {
            this.processedList.push({
                webFont,
                key: '',
                url: null,
                error: null,
                size: 0,
                localFontPath: '',
            },);
        },);
    }

    /**
     * SetWFKeys
     * @returns {null} null
     */
    setWFKeys() {
        for (let i = 0; i < this.processedList.length; i += 1) {
            this.processedList[i].key = WFKey.getKey(this.processedList[i].webFont, this.sourceFont,);
        }
    }

    /**
     * Generate WebFont
     * @param {WebFont} webFont WebFont
     * @param {String} wfkey Web Font Key
     * @returns {String} Local Font Path
     */
    async convertFont(webFont, wfkey,) {
        try {
            const noObfuscateFontsFormats = wfgConfig.get('noObfuscateFontsFormats',);
            const params = {
                sourceFontPath: this.sourceFontPath,
                outFileName: wfkey,
                outDir: this.outDir,
                webFontFormats: [
                    webFont.fontFormat,
                ],
                obfuscate: !(noObfuscateFontsFormats.includes(webFont.fontFormat,)),
                unicodeRanges: webFont.subset.toJSON(),
                isOpenTypeRequired: JSON.parse(webFont.includeOpenType,),
                licenceMetadata: webFont.licenceMetadata,
                lineHeightAdjustment: JSON.parse(webFont.lineHeightAdjustment,),
            };
            if (this.anonymize) {
                params.anonymize = this.sourceFont.refVal;
            }
            if (webFont.subset.length === 0) {
                delete params.unicodeRanges;
            }
            if (Object.keys(webFont.licenceMetadata,).length === 0) {
                delete params.licenceMetadata;
            }
            await new LibFont(params,).convertSubset();
        } catch (error) {
            throw new commonErrors.Error(
                errors.ERR_LIBFONT,
                error,
            );
        }
        let fontPath = path.join(this.outDir, wfkey,);
        fontPath = `${fontPath}.${webFont.fontFormat}`;
        return fontPath;
    }

    /**
     * Sets the presigned url
     * @returns {Promise} resolves with cachecount
     */
    async setPresignedUrlForAlreadyStoredWebFont() {
        if (this.sourceFont.type
            === SourceFont.types.md5) {
            const folder = wfgConfig.get('S3Details.persistentBucketWebfontFolder',);
            const prefix = `${folder}/${this.sourceFont.refVal}/`;
            const fullKeys = this.processedList
                .map((item,) => `${folder}/${this.sourceFont.refVal}/${item.key}`,);
            const hits = await this.wfUploader
                .batchGeneratePreSignedUrlsForExistingKeys(prefix, fullKeys,);
            for (let i = 0; i < this.processedList.length; i += 1) {
                const entry = hits.get(fullKeys[i],);
                if (entry) {
                    this.processedList[i].url = entry.preSignedUrl;
                    this.processedList[i].size = entry.size;
                }
            }
        }

        return this.processedList.filter((item,) => item.url !== null,).length;
    }

    /**
     * Create Out directory
     * @returns {Error} null if success, error object otherwise
     */
    async createOutDir() {
        try {
            ensureWritableDirectory(wfgConfig.get('outDir',),);
            await fsExtra.ensureDir(this.outDir,);
        } catch (err) {
            if (err.message === errors.ERR_OUTDIR_NOT_WRITABLE) {
                throw err;
            }
            throw new commonErrors.Error(errors.ERR_CREATE_DIR, err,);
        }
    }

    /**
     * convertRemainingFonts
     * @returns {null} null
     */
    async convertRemainingFonts() {
        await Promise.all(this.processedList.map(async (item, index,) => {
            if (item.url === null && item.error === null) {
                try {
                    this.processedList[index].localFontPath = await this
                        .convertFont(item.webFont, item.key,);
                } catch (err) {
                    this.processedList[index].error = err;
                }
            }
        },),);
    }

    /**
     * uploadRemainingFonts
     * @returns {null} null
     */
    async uploadRemainingFonts() {
        await Promise.all(this.processedList.map(async (item, index,) => {
            if (item.url === null && item.error === null) {
                try {
                    this.processedList[index].url = await this.uploadModule(
                        fsExtra.createReadStream(item.localFontPath,),
                        `${wfgConfig.get('S3Details.persistentBucketWebfontFolder',)}/${this.sourceFont.refVal}/${item.key}`,
                    );
                    const { size, } = await fsExtra.stat(item.localFontPath,);
                    this.processedList[index].size = size;
                } catch (err) {
                    this.processedList[index].error = err;
                }
            }
        },),);
    }

    /**
     * Generate the webfonts
     * @returns {Array} returns array of objects having information
     *                  about web fonts
     */
    async generate() {
        this.setWFKeys();
        const count = await this.setPresignedUrlForAlreadyStoredWebFont();
        if (count < this.wfList.length) {
            await this.createOutDir();
            try {
                await FontDownloader
                    .download(this.sourceFont, this.sourceFontPath,);
                await this.convertRemainingFonts();
                await this.uploadRemainingFonts();
            } finally {
                await this.cleanup();
            }
        }
        return this.processedList.map((item,) => ({
            webFont: item.webFont,
            url: item.url,
            size: item.size,
            error: item.error,
        }),);
    }

    /**
     * Cleanup the requestId folder
     * @returns {null} null
     */
    async cleanup() {
        try {
            await fsExtra.remove(this.outDir,);
        } catch (err) {
            throw new commonErrors.Error(errors.ERR_REMOVE_DIR, err,);
        }
    }
}

module.exports = WebFontGenerator;
