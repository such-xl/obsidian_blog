# Cloudflare R2 image hosting

This blog renders article HTML from `CONTENT_BASE_URL`. Store image URLs directly
in the generated article `contentHtml` as absolute URLs, for example:

```markdown
![Alt text](https://img.example.com/blog/2026/06/my-post-diagram.webp)
```

That keeps the frontend simple: the post page renders regular `<img>` tags from
the remote HTML, so `next/image` and `next.config.mjs` do not need changes unless
the app later starts rendering remote images through React components.

## Recommended architecture

Use Cloudflare R2 as object storage and publish it through a custom domain.

```text
Obsidian vault -> upload image to R2 -> insert public URL in Markdown
              -> content exporter emits contentHtml with the same public URL
              -> Next.js blog renders the image
```

Use a domain such as:

```text
https://img.example.com
```

Avoid depending on an R2 development/public preview hostname for production
posts. A custom domain gives stable URLs and lets Cloudflare cache the images at
the edge.

## Bucket and URL convention

Create one R2 bucket, for example:

```text
blog-images
```

Use immutable, date-scoped object keys:

```text
blog/YYYY/MM/<content-hash>.<ext>
```

Examples:

```text
blog/2026/06/9f4a6a1d3b2c.webp
blog/2026/06/e7c9a40364fa.png
```

Prefer `webp` or optimized `jpg/png` depending on the source image. Use a
content hash in the filename whenever the upload tool supports it. Do not
overwrite an existing public URL when the image content changes; upload a new
object key instead so browser and CDN caches remain correct.

## Cloudflare setup checklist

1. Create an R2 bucket named `blog-images`.
2. Connect a custom domain, for example `img.example.com`.
3. Enable public read access only through the public/custom domain.
4. Create an R2 API token or S3-compatible access key for uploads.
5. Keep upload credentials out of this repository.

## Upload with the AWS CLI

R2 supports an S3-compatible API. After creating R2 access keys in Cloudflare,
configure these environment variables locally:

```bash
export AWS_ACCESS_KEY_ID="..."
export AWS_SECRET_ACCESS_KEY="..."
export R2_ACCOUNT_ID="..."
export R2_BUCKET="blog-images"
export IMAGE_HOST="https://img.example.com"
```

Upload one image:

```bash
aws s3 cp ./path/to/image.webp "s3://$R2_BUCKET/blog/2026/06/9f4a6a1d3b2c.webp" \
  --endpoint-url "https://$R2_ACCOUNT_ID.r2.cloudflarestorage.com" \
  --cache-control "public, max-age=31536000, immutable" \
  --content-type "image/webp"
```

Use this Markdown in Obsidian:

```markdown
![Image description](https://img.example.com/blog/2026/06/9f4a6a1d3b2c.webp)
```

## Upload with PicGo

For day-to-day writing, PicGo is a better fit than the command line. Install an
S3-compatible uploader plugin in PicGo and configure it for Cloudflare R2.

Typical PicGo S3/R2 values:

```text
Endpoint: https://<Cloudflare Account ID>.r2.cloudflarestorage.com
Region: auto
Bucket: blog-images
Access Key ID: <R2 Access Key ID>
Secret Access Key: <R2 Secret Access Key>
Custom URL / Domain: https://img.example.com
Path prefix: leave empty when using this repository's PicGo plugin
```

Treat the S3 path setting as a literal folder prefix unless the specific PicGo
plugin documents template support. If you enter `{hash}.{ext}` in a field that
does not support templates, R2 will store an object literally named
`{hash}.{ext}`, and the public URL will contain `%7Bhash%7D.%7Bext%7D`.

Some S3 plugins do not accept `auto` as a region. In that case, use `us-east-1`,
which Cloudflare aliases to the R2 `auto` region for S3 compatibility.

This repository includes a local PicGo plugin at
`picgo-plugin-r2-hash-webp/`. It converts images to WebP, hashes the final WebP
bytes, and sets the object key before the S3 uploader runs.

Recommended plugin settings:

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

With the plugin enabled, leave the S3 uploader's path field empty. The plugin
will produce object keys like:

```text
2026/06/9f4a6a1d3b2c.webp
```

If you want a `blog/` prefix in the public URL, use this plugin setting instead:

```text
pathTemplate: blog/{year}/{month}
```

Avoid numeric auto-increment names such as `001.webp` unless a plugin explicitly
manages the counter. Incrementing requires checking existing objects or keeping
shared state, which can collide across devices or after files are deleted.

Prefer content-hash naming:

```text
YYYY/MM/<content-hash>.<ext>
```

The recommended final object key is:

```text
YYYY/MM/<content-hash>.<ext>
```

Example:

```text
2026/06/9f4a6a1d3b2c.webp
```

Use a hash generated from the file content rather than a random string. That
keeps repeated uploads deduplicated and makes cache invalidation automatic: when
the image content changes, the hash and URL change too.

## When to use Cloudflare Images instead

Cloudflare Images is better when the blog needs managed image variants,
on-demand resizing, signed/private delivery, or upload APIs for end users.

For a personal Obsidian blog with mostly static article images, R2 plus a custom
domain is usually simpler: one public URL per image, low operational overhead,
and no frontend integration work.

## Existing attachments

This repository does not contain the Obsidian source vault. Migrate existing
attachments in the content repository instead:

1. Upload each attachment to R2.
2. Replace local Obsidian embeds or relative paths with the public R2 URL.
3. Regenerate `posts.json` and `posts/<slug>.json`.
4. Confirm the generated `contentHtml` contains absolute `https://img...` URLs.
