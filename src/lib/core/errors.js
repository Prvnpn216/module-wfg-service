module.exports = {
    ERR_DOWNLOAD_FONT: 'ERR_DOWNLOAD_FONT',
    ERR_WFM_DOWNLOAD: 'ERR_WFM_DOWNLOAD',
    ERR_OUTDIR_NOT_WRITABLE: 'ERR_OUTDIR_NOT_WRITABLE',
    ERR_REMOVE_DIR: 'ERR_REMOVE_DIR',
    ERR_CREATE_DIR: 'ERR_CREATE_DIR',
    ERR_INVALID_ARGS: 'ERR_INVALID_ARGS',
    ERR_LIBFONT: 'ERR_LIBFONT',
    ERR_UPLOAD_FONT: 'ERR_UPLOAD_FONT',
    ERR_DELETE_FONT: 'ERR_DELETE_FONT',
    ERR_GENERATE_PRESIGNED_URL: 'ERR_GENERATE_PRESIGNED_URL',
    addInnerError: (error, innerError,) => {
        const xError = {
            error,
            innerError,
        };
        return xError;
    },
};
