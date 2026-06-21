const sha = require('sha256',);
const wfgConfig = require('../../../../src/lib/wfgConfig',);

jest.mock('../../../../src/lib/wfgConfig',);
const WFKey = require('../../../../src/modules/wfkey/index',);
const SourceFont = require('../../../../src/lib/datamodels/source',);

const mockConfig = {
    supportedSourceFontTypes: {
        md5: 0,
        fontFile: 1,
        fontURL: 2,
    },
};
wfgConfig.get.mockImplementation((key,) => mockConfig[key],);

jest.mock('sha256',);

const webFont = {
    fontFormat: 'woff',
    subset: [
        { start: '5645', end: '6778', },
        { start: '4445', end: '8978', },
    ],
    includeOpenType: 'true',
    licenceMetadata: {
        author: 'WOFF metadata',
    },
    lineHeightAdjustment: 'true',
    anonymize: false,
    wfkey: '',
};

describe('wf key test cases', () => {
    beforeEach(() => {
        sha.mockClear();
        sha.mockImplementation(jest.fn(),);
        sha.mockReturnValue('32 bit hash',);
    },);

    test('get key shouold return key for md5', () => {
        const sourceFontMDFiveHash = '235832F5ACE517319E95621CADFF41FA';
        const generatedKey = WFKey.getKey(webFont, new SourceFont().parse(
            {
                type: SourceFont.types.md5,
                refVal: sourceFontMDFiveHash,
            },
        ),);
        expect(sha,).toBeCalledTimes(1,);
        expect(sha,).toBeCalledWith(
            webFont.fontFormat
            + webFont.subset.map((obj,) => JSON.stringify(obj,),).join(',',)
            + sourceFontMDFiveHash
            + webFont.includeOpenType
            + webFont.lineHeightAdjustment
            + webFont.anonymize,
        );
        expect(generatedKey,).toBe('32 bit hash',);
    },);
    test('get key shouold return key for fontURL', () => {
        const sourceFontURL = 'http://sample.com/a.woff';
        WFKey.getKey(webFont, new SourceFont().parse(
            {
                type: SourceFont.types.fontURL,
                refVal: sourceFontURL,
            },
        ),);
        expect(sha,).toBeCalledTimes(1,);
        expect(sha,).toBeCalledWith(
            webFont.fontFormat
            + webFont.subset.map((obj,) => JSON.stringify(obj,),).join(',',)
            + sourceFontURL
            + webFont.includeOpenType
            + webFont.lineHeightAdjustment
            + webFont.anonymize,
        );
    },);
    test('get key shouold return key for fontFile', () => {
        const sourceFontFile = { path: 'a.woff', };
        WFKey.getKey(webFont, new SourceFont().parse(
            {
                type: SourceFont.types.fontFile,
                refVal: sourceFontFile,
            },
        ),);
        expect(sha,).toBeCalledTimes(1,);
        expect(sha,).toBeCalledWith(
            webFont.fontFormat
            + webFont.subset.map((obj,) => JSON.stringify(obj,),).join(',',)
            + sourceFontFile.path
            + webFont.includeOpenType
            + webFont.lineHeightAdjustment
            + webFont.anonymize,
        );
    },);
},);
