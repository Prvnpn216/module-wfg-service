/**
 * This class is a generic class to define arrays of custom objects
 */
class BaseCollections extends Array {
    /**
     * Constructor
     */
    constructor() {
        super();
        this.modelType = null;
    }

    /**
    * This function returns the caller object
    * after populating its fields by parsing the rawObject in parameter
    * @memberof BaseCollections
    * @param {Array} rawArray - the array to be parsed
    * @returns {Object} this -  the caller object
    */
    parse(rawArray,) {
        if (!Array.isArray(rawArray,)) {
            throw new Error('expected array. got something else',);
        }
        rawArray.forEach((item,) => {
            const model = new this.modelType();
            model.parse(item,);
            this.push(model,);
        },);
        return this;
    }

    /**
    * This function returns a JSON object created from the caller object
    * @memberof BaseCollections
    * @returns {Array} Array of Objects
    */
    toJSON() {
        return Array.from(this,).map((model,) => model.toJSON(),);
    }

    /**
    * This function returns a Array of Models created from the caller object
    * @memberof BaseCollections
    * @returns {Array} Array of BaseModel
    */
    toArray() {
        return Array.from(this,);
    }

    /**
    * This function returns a deep copy of the collection
    * @memberof BaseCollections
    * @returns {BaseCollections} deep copy of the collection
    */
    clone() {
        const collection = new this.constructor();
        collection.parse(this.toJSON(),);
        return collection;
    }
}

module.exports.default = BaseCollections;
