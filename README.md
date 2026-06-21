# @monotype/module-wfg-service

Programmatic web font generation library. Call `initWfg()` once, then `generateWebFonts()` or `generateWebFontSizes()`.

## Usage

```js
const { initWfg, generateWebFonts, validateFlatParams } = require('@monotype/module-wfg-service');

initWfg({
  S3Details: {
    persistentBucket: process.env.PERSISTENT_BUCKET,
    tempBucket: process.env.TEMP_BUCKET,
  },
  wfmBaseUrl: process.env.WFM_BASE_URL,
  logging: { logDir: process.env.LOG_DIR },
  ...(process.env.S3_ENDPOINT ? { awsConfig: { endpoint: process.env.S3_ENDPOINT } } : {}),
});

const results = await generateWebFonts({
  sourceType: 'md5',
  md5: '235832F5ACE517319E95621CADFF41FA',
  fontFormats: ['woff', 'woff2'],
});
```

## Validation

| API | Validation |
|-----|------------|
| `generateWebFonts()` | Lightweight `validateLite` only (no Joi) |
| `validateFlatParams()` | Full Joi — opt-in for HTTP/multipart callers |
| `initWfg()` | Required S3 buckets and `wfmBaseUrl` |

## Logging

Set `logging.logDir` / `LOG_DIR` to a writable directory before use. Logs write to `{logDir}/logs.log`.

## AWS

S3 uses the AWS SDK default credential chain (e.g. IAM roles). For LocalStack, pass `awsConfig.endpoint`.

## Follow-up

[`src/lib/correlationContext.js`](src/lib/correlationContext.js) provides async correlation-ID helpers; wiring into the public API and analytics is planned for a later release.

## Development

Requires Artifactory access for `@monotype/module-wfs-subsetter` (see `.npmrc`).

```bash
npm install
npm test
npm run lint
npm pack
```
