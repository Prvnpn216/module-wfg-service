/* eslint-disable max-classes-per-file */
const BaseDataModel = require('./baseDataModel',).default;
const {
    URList,
} = require('./unicodeRange',);

const BaseCollections = require('./baseCollections',).default;

/**
 * Class WebFont
 */
class WebFont extends BaseDataModel {
    /**
     * Contructor
     */
    constructor() {
        super();
        this.fontFormat = 0;
        this.includeOpenType = 'true';
        this.subset = new URList();
        this.licenceMetadata = {};
        this.lineHeightAdjustment = false;
        this.anonymize = false;
        this.initializeMap();
    }

    /**
     * This function initializes the map inherited from the BaseDataModel.
     * The keys of the map are those keys in the unparsed object
     * which have a custom object/array as value.
     * The values to the keys are those custom classes.
     * @returns {undefined}
     */
    initializeMap() {
        this.map.set('subset', URList,);
    }
}

/**
 * Class WFList to create a list of webfont required
 */
class WFList extends BaseCollections {
    /**
     * Contructor
     */
    constructor() {
        super();
        this.modelType = WebFont;
    }
}

module.exports = {
    WebFont,
    WFList,
};
