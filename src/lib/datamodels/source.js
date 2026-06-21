const wfgConfig = require('../wfgConfig',);
const BaseDataModel = require('./baseDataModel',).default;

/**
 * SourceFont
 */
class SourceFont extends BaseDataModel {
    /**
     * Contructor
     */
    constructor() {
        super();
        this.type = '';
        this.refVal = '';
    }

    /**
     *Types getter
     *
     * @readonly
     * @static
     * @memberof SourceFont
     */
    static get types() {
        return wfgConfig.get('supportedSourceFontTypes',);
    }
}

module.exports = SourceFont;
