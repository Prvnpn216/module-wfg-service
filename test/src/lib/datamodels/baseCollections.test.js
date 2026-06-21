/* eslint-disable max-classes-per-file */
const BaseDataModel = require('../../../../src/lib/datamodels/baseDataModel',).default;
const BaseCollections = require('../../../../src/lib/datamodels/baseCollections',).default;

/**
 * Custom Class
 */
class CustomClass extends BaseDataModel {
    /**
     * constructor
     */
    constructor() {
        super();
        this.customItem = 0;
        this.customMsg = '';
    }
}

/**
 * Custom Collections
 */
class CustomClassCollections extends BaseCollections {
    /**
     * Constructor
     */
    constructor() {
        super();
        this.modelType = CustomClass;
    }
}

const dummyRawData = [
    {
        customItem: 3,
        customMsg: 'This is a custom class message',
    },
    {
        customItem: 4,
        customMsg: 'This is another custom class message',
    },
];

describe('BaseCollections Test Suite', () => {
    let testee;

    beforeEach(() => {
        testee = new CustomClassCollections();
    },);

    afterEach(() => {
        testee = null;
    },);

    test('test if class BaseCollections properly inherited', () => {
        expect(testee.parse,).toBeInstanceOf(Function,);
        expect(testee.toJSON,).toBeInstanceOf(Function,);
    },);

    test('test parse Function, if rawobject is array', () => {
        testee.parse(dummyRawData,);
        expect(testee[0].customItem,).toBe(3,);
        expect(testee[0].customMsg,).toBe('This is a custom class message',);
        expect(testee[1].customItem,).toBe(4,);
        expect(testee[1].customMsg,).toBe('This is another custom class message',);
    },);

    test('test parse Function, if rawobject is not an array', () => {
        expect(() => {
            testee.parse({},);
        },).toThrow('expected array. got something else',);
        expect(() => {
            testee.parse('hi',);
        },).toThrow('expected array. got something else',);
        expect(() => {
            testee.parse(23,);
        },).toThrow('expected array. got something else',);
    },);

    test('test toJSON Function', () => {
        testee.parse(dummyRawData,);

        const JSONResult = testee.toJSON();
        expect(JSONResult,).toStrictEqual(dummyRawData,);
    },);

    test('test toArray Function', () => {
        testee.parse(dummyRawData,);
        const result = testee.toArray();
        expect(result,).not.toBe(dummyRawData,);
        result.forEach((item, idx,) => {
            expect(item,).toBeInstanceOf(CustomClass,);
            expect(item.toJSON(),).toStrictEqual(dummyRawData[idx],);
        },);
    },);

    test('test clone Function', () => {
        testee.parse(dummyRawData,);
        const result = testee.clone();
        expect(result,).not.toBe(dummyRawData,);
        result.forEach((item, idx,) => {
            expect(item,).toBeInstanceOf(CustomClass,);
            expect(item,).not.toBe(dummyRawData[idx],);
        },);
    },);
},);
