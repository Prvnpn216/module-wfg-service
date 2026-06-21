/* eslint-disable max-classes-per-file */
const BaseDataModel = require('../../../../src/lib/datamodels/baseDataModel',).default;

/**
 * CustomClass
 */
class CustomClass extends BaseDataModel {
    /**
     * constructor
     */
    constructor() {
        super();
        this.customItem = 0;
        this.customMsg = 'defaultMsg';
    }
}

/**
 * ChildClass
 */
class ChildClass extends BaseDataModel {
    /**
     * constructor
     */
    constructor() {
        super();
        this.name = 'defaultName';
        this.project = 'defaultProject';
        this.example = new CustomClass();
        this.initializeMap();
    }

    /**
     * initializeMap
     * @returns {undefined}
     */
    initializeMap() {
        this.map.set('example', CustomClass,);
    }
}

const dummyRawData = {
    name: 'dummy',
    project: 'test',
    example: {
        customItem: 3,
        customMsg: 'This is a custom class message',
    },
};

describe('BaseDataModel Test Suite', () => {
    let testee;
    beforeEach(() => {
        testee = new ChildClass();
    },);

    afterEach(() => {
        testee = null;
    },);

    test('test if class BaseDataModel properly inherited', () => {
        expect(testee.parse,).toBeInstanceOf(Function,);
        expect(testee.toJSON,).toBeInstanceOf(Function,);
        expect(testee.initializeMap,).toBeInstanceOf(Function,);
    },);

    it('test parse Function', () => {
        testee.parse(dummyRawData,);

        expect(testee.name,).toBe('dummy',);
        expect(testee.project,).toBe('test',);
        expect(testee.example.toJSON(),).toStrictEqual(dummyRawData.example,);
    },);

    it('test parse Function if falsy values (null/undefined/false) in rawObject', () => {
        testee.parse(null,);

        expect(testee.name,).toBe('defaultName',);
        expect(testee.project,).toBe('defaultProject',);
        expect(testee.example.customMsg,).toBe('defaultMsg',);
        expect(testee.example.customItem,).toBe(0,);

        testee.parse(undefined,);

        expect(testee.name,).toBe('defaultName',);
        expect(testee.project,).toBe('defaultProject',);
        expect(testee.example.customMsg,).toBe('defaultMsg',);
        expect(testee.example.customItem,).toBe(0,);

        testee.parse(false,);

        expect(testee.name,).toBe('defaultName',);
        expect(testee.project,).toBe('defaultProject',);
        expect(testee.example.customMsg,).toBe('defaultMsg',);
        expect(testee.example.customItem,).toBe(0,);
    },);

    it('test parse Function if a key is missing in rawObject', () => {
        const incompleteRawData = {
            project: 'test',
            example: {
                customItem: 3,
                customMsg: 'This is a custom class message',
            },
        };

        testee.parse(incompleteRawData,);

        expect(testee.name,).toBe('defaultName',);// this key is missing in rawObject
        expect(testee.project,).toBe('test',);
        expect(testee.example.toJSON(),)
            .toStrictEqual(incompleteRawData.example,);
    },);

    it('test parse Function if a key is null in rawObject', () => {
        const incompleteRawData = {
            project: 'test',
            example: {
                customItem: 3,
                customMsg: 'This is a custom class message',
            },
            name: null,
        };

        testee.parse(incompleteRawData,);

        expect(testee.name,).toBe('defaultName',);// this key is null in rawObject
        expect(testee.project,).toBe('test',);
        expect(testee.example.toJSON(),)
            .toStrictEqual(incompleteRawData.example,);
    },);

    it('test parse Function if non object value(but non falsy) in rawObject', () => {
        expect(() => {
            testee.parse([],);// array
        },).toThrow('expected object. got something else ',);
        expect(() => {
            testee.parse(true,);// boolean
        },).toThrow('expected object. got something else ',);
        expect(() => {
            testee.parse('true',);// string
        },).toThrow('expected object. got something else ',);
        expect(() => {
            testee.parse(23,);// number
        },).toThrow('expected object. got something else ',);
    },);

    it('test toJSON Function', () => {
        testee.parse(dummyRawData,);

        const JSONResult = testee.toJSON();

        expect(JSONResult,).toStrictEqual(dummyRawData,);
    },);

    it('test clone function', () => {
        testee.parse(dummyRawData,);
        const result = testee.clone();

        expect(result,).not.toBe(dummyRawData,);
        expect(result.example,).not.toBe(dummyRawData.example,);
        expect(result.example.toJSON(),).toStrictEqual(dummyRawData.example,);
    },);
},);
