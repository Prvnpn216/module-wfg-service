const { WebFont, } = require('../../../../src/lib/datamodels/webFont',);

module.exports = {
    wflistArray: [{
        fontFormat: 'woff',
        subset: [{
            start: '0E01',
            end: '0E5B',
        }, {
            start: '0E02',
            end: '0E5C',
        },
        ],
        licenceMetadata: {
            key: 'test_key',
            value: 'test_value',
        },
        anonymize: 'md5refVal',
    },
    {
        fontFormat: 'woff2',
        subset: [{
            start: '0E03',
            end: '0E5D',
        }, {
            start: '0E04',
            end: '0E5E',
        },
        ],
        licenceMetadata: {
            key: 'test_key',
            value: 'test_value',
        },
        anonymize: 'md5refVal',
    },
    {
        fontFormat: 'eot',
        subset: [{
            start: '0E01',
            end: '0E5B',
        }, {
            start: '0E02',
            end: '0E5C',
        },
        ],
        licenceMetadata: {
            key: 'test_key',
            value: 'test_value',
        },
        anonymize: 'md5refVal',
    },
    ],
    generatedList: [{
        webFont: new WebFont().parse({
            fontFormat: 'woff',
            subset: [{
                start: '0E01',
                end: '0E5B',
            }, {
                start: '0E02',
                end: '0E5C',
            },
            ],
            licenceMetadata: {
                key: 'test_key',
                value: 'test_value',
            },
            anonymize: 'md5refVal',
        },),
        url: 'https://dummy-url-of-s3.woff',
        error: null,
        size: 10,
    },
    {
        webFont: new WebFont().parse({
            fontFormat: 'woff2',
            subset: [{
                start: '0E03',
                end: '0E5D',
            }, {
                start: '0E04',
                end: '0E5E',
            },
            ],
            licenceMetadata: {
                key: 'test_key',
                value: 'test_value',
            },
            anonymize: 'md5refVal',
        },),
        url: 'https://dummy-url-of-s3.woff',
        error: null,
        size: 10,
    },
    {
        webFont: new WebFont().parse({
            fontFormat: 'eot',
            subset: [{
                start: '0E01',
                end: '0E5B',
            }, {
                start: '0E02',
                end: '0E5C',
            },
            ],
            licenceMetadata: {
                key: 'test_key',
                value: 'test_value',
            },
            anonymize: 'md5refVal',
        },),
        url: 'https://dummy-url-of-s3.woff',
        error: null,
        size: 10,
    },
    ],
    webFont: new WebFont().parse({
        fontFormat: 'woff',
        subset: [{
            start: '0E01',
            end: '0E5B',
        }, {
            start: '0E02',
            end: '0E5C',
        },
        ],
        licenceMetadata: {
            key: 'test_key',
            value: 'test_value',
        },
        anonymize: 'md5refVal',
        wfkey: '',
    },),
};
