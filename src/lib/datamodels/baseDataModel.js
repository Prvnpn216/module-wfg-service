/**
 * This class is base class for all data model classes.
 * they inherit the properties of this class
 */
class BaseDataModel {
    /**
    * constructor
    * Creates an instance of BaseDataModel.
    * @memberof BaseDataModel
    */
    constructor() {
        Object.defineProperty(this, 'map', {
            enumerable: false,
            value: new Map(),
        },);
    }

    /**
     * This function returns the caller object
     * after populating its fields by parsing the rawObject passed in parameter
     * @memberof BaseDataModel
     * @param {Object} rawObject - the object to be parsed
     * @returns {Object} -  the caller object
     */
    parse(rawObject,) {
        if (!rawObject) {
            return this;
        }

        const type = Object.prototype.toString.call(rawObject,);

        if (type !== '[object Object]') {
            throw new Error('expected object. got something else ',);
        }

        const keyArray = Object.keys(rawObject,);
        keyArray.forEach((key,) => {
            let data = rawObject[key];
            if (data != null
                && Object.prototype.hasOwnProperty.call(this, key,)
            ) {
                if (this.map.has(key,)) {
                    const Constructor = this.map.get(key,);
                    const obj = new Constructor();
                    data = obj.parse(data,);
                }
                this[key] = data;
            }
        },);

        return this;
    }

    /**
     * This function returns a JSON object created from the caller object
     * @memberof BaseDataModel
     * @returns {Object} result -  an object with JSON form of caller object
     */
    toJSON() {
        const result = {};
        Object.keys(this,).forEach((key,) => {
            result[key] = this.map.has(key,) ? this[key].toJSON() : this[key];
        },);
        return result;
    }

    /**
     * returns deep copy of the BaseDataNodel
     *
     * @returns {BaseDataModel} deep copy of base data model
     * @memberof BaseDataModel
     */
    clone() {
        const model = new this.constructor();
        model.parse(this.toJSON(),);
        return model;
    }
}

module.exports.default = BaseDataModel;
