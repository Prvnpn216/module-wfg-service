/* eslint-disable max-classes-per-file */
const BaseDataModel = require('./baseDataModel',).default;
const BaseCollections = require('./baseCollections',).default;

/**
 * UnicodeRange Data Model
 */
class UnicodeRange extends BaseDataModel {
    /**
     * Constructor
     */
    constructor() {
        super();
        this.start = 0;
        this.end = 0;
    }
}

/**
 * UnicodeRange Data Model
 */
class URList extends BaseCollections {
    /**
     * Constructor
     */
    constructor() {
        super();
        this.modelType = UnicodeRange;
    }
}

module.exports = {
    UnicodeRange,
    URList,
};
