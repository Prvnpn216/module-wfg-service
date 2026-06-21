export type WebFontFormat = 'woff' | 'woff2' | 'eot' | 'otf' | 'ttf';

export type SourceType = 'md5' | 'fontFile' | 'fontURL';

export interface UnicodeSubset {
    start: string;
    end: string;
}

export interface FontFileUpload {
    originalFilename: string;
    size: number;
    path?: string;
    name?: string;
    [key: string]: unknown;
}

export interface InitWfgS3Details {
    persistentBucket: string;
    tempBucket: string;
}

export interface InitWfgAwsConfig {
    endpoint?: string;
    region?: string;
    s3ForcePathStyle?: boolean;
}

export interface InitWfgLogging {
    logDir?: string;
    period?: string;
    count?: number | string;
}

export interface InitWfgEnv {
    host: string;
    port: number | string;
}

export interface InitWfgOptions {
    S3Details: InitWfgS3Details;
    wfmBaseUrl: string;
    awsConfig?: InitWfgAwsConfig;
    logging?: InitWfgLogging;
    outDir?: string;
    env?: InitWfgEnv;
    enableSwagger?: boolean;
}

export interface GenerateWebFontsBase {
    fontFormats: WebFontFormat[];
    subsets?: UnicodeSubset[];
    includeOpenType?: boolean;
    licenceMetadata?: Record<string, unknown>;
    lineHeightAdjustment?: boolean;
    anonymize?: boolean;
}

export interface GenerateWebFontsMd5Params extends GenerateWebFontsBase {
    sourceType: 'md5';
    md5: string;
}

export interface GenerateWebFontsFileParams extends GenerateWebFontsBase {
    sourceType: 'fontFile';
    fontFile: FontFileUpload;
}

export interface GenerateWebFontsUrlParams extends GenerateWebFontsBase {
    sourceType: 'fontURL';
    fontURL: string;
}

export type GenerateWebFontsParams =
    | GenerateWebFontsMd5Params
    | GenerateWebFontsFileParams
    | GenerateWebFontsUrlParams;

export interface WebFontGenerateResult {
    statusCode: number;
    url?: string;
    errorMessage: string;
    fontFormat: string;
    subset?: string;
    webFontSize: number;
}

export type WebFontSizeResult = Omit<WebFontGenerateResult, 'url'>;

export function initWfg(options: InitWfgOptions): void;

export function generateWebFonts(
    params: GenerateWebFontsParams,
): Promise<WebFontGenerateResult[]>;

export function generateWebFontSizes(
    params: GenerateWebFontsParams,
): Promise<WebFontSizeResult[]>;

export function validateFlatParams(params: GenerateWebFontsParams): {
    sourceType: SourceType;
    body: Record<string, unknown>;
    rawParams: GenerateWebFontsParams;
};
