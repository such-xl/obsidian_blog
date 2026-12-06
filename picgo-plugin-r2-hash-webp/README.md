# picgo-plugin-r2-hash-webp

PicGo lifecycle plugin for static blog image hosting.

It runs before the active PicGo uploader:

1. Convert supported images to WebP.
2. Hash the final uploaded bytes.
3. Rename `fileName` to a stable object key such as `2026/06/9f4a6a1d3b2c.webp`.

The plugin does not upload to R2 by itself. Keep using your existing PicGo S3/R2
uploader.

## Install locally

Install dependencies inside this plugin folder:

```bash
cd picgo-plugin-r2-hash-webp
npm install
```

Then import the plugin folder in PicGo 2.3+:

```text
PicGo -> Plugin Settings -> Import Local Plugin -> select picgo-plugin-r2-hash-webp
```

Restart PicGo completely after importing or changing the plugin.

For older PicGo versions on macOS, install it into PicGo's config directory:

```bash
cd "$HOME/Library/Application Support/picgo"
npm install "/absolute/path/to/picgo-plugin-r2-hash-webp"
```

## PicGo S3/R2 uploader settings

Let this plugin generate the date path and hash filename. In your S3/R2 uploader,
leave the storage path field empty if the uploader allows it.

Recommended R2 values:

```text
Endpoint: https://<Cloudflare Account ID>.r2.cloudflarestorage.com
Region: auto
Bucket: <R2 bucket>
Custom URL / Domain: https://imgblog.xlich.net
Storage path: empty
```

If your S3 plugin requires a storage path, set this plugin's `pathTemplate` to
empty and set the S3 storage path to a literal prefix such as:

```text
2026/06/
```

Do not put `{hash}.{ext}` in the S3 storage path field unless that exact S3
plugin documents support for those placeholders.

## Plugin settings

```text
pathTemplate: {year}/{month}
hashAlgorithm: sha256
hashLength: 12
quality: 88
effort: 4
lossless: false
skipExtensions: .gif,.svg
failOnError: true
```

With the default settings, an uploaded PNG becomes:

```text
2026/06/9f4a6a1d3b2c.webp
```

Use `blog/{year}/{month}` if you want:

```text
blog/2026/06/9f4a6a1d3b2c.webp
```

## Notes

- Hashing happens after WebP conversion, so the URL changes only when the final
  uploaded bytes change.
- Existing WebP images are not re-encoded; they are hash-renamed.
- GIF and SVG are skipped by default to avoid breaking animation or vector
  rendering. They are still hash-renamed with their original extension.
- If WebP conversion fails, the default behavior is to stop the upload.

