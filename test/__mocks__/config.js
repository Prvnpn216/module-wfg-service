module.exports = {
    get: jest.fn((key,) => {
        const configValues = {
            'logger.bunyan.name': 'service-web-font-generator',
            'logger.bunyan.type': 'rotating-file',
            'logger.bunyan.path': './logs.log',
            'logger.bunyan.period': '5h',
            'logger.bunyan.count': 3,
            'api.BASE_URI': '/webfont/',
            enableSwagger: false,
        };
        return configValues[key];
    },),
};
