const assert = require('assert')
const crypto = require('crypto')
const {
  normalizeOptions,
  processImage,
  renderPathTemplate
} = require('../lib/processor')

function fakeSharp(input) {
  const state = {
    input,
    webpOptions: null
  }

  return {
    rotate() {
      return this
    },
    webp(options) {
      state.webpOptions = options
      return this
    },
    async toBuffer() {
      return {
        data: Buffer.from(`webp:${state.input.toString('hex')}:${state.webpOptions.quality}`),
        info: {
          width: 800,
          height: 600
        }
      }
    }
  }
}

async function testConvertsToWebpAndHashesConvertedContent() {
  const item = {
    buffer: Buffer.from('png-content'),
    fileName: 'screen.png',
    extname: '.png'
  }
  const options = normalizeOptions({
    pathTemplate: '{year}/{month}',
    hashAlgorithm: 'sha256',
    hashLength: 12,
    quality: 80
  })
  const now = new Date('2026-06-30T09:57:07Z')

  await processImage(item, options, { sharp: fakeSharp, now })

  const expectedBuffer = Buffer.from(`webp:${Buffer.from('png-content').toString('hex')}:80`)
  const expectedHash = crypto.createHash('sha256').update(expectedBuffer).digest('hex').slice(0, 12)

  assert.strictEqual(item.fileName, `2026/06/${expectedHash}.webp`)
  assert.strictEqual(item.extname, '.webp')
  assert.deepStrictEqual(item.buffer, expectedBuffer)
  assert.strictEqual(item.width, 800)
  assert.strictEqual(item.height, 600)
}

async function testSkipsConfiguredExtensionsButStillHashes() {
  const item = {
    buffer: Buffer.from('<svg></svg>'),
    fileName: 'diagram.svg',
    extname: '.svg'
  }
  const options = normalizeOptions({
    pathTemplate: 'blog/{year}/{month}',
    hashAlgorithm: 'md5',
    hashLength: 8,
    skipExtensions: '.svg,.gif'
  })
  const now = new Date('2026-06-30T09:57:07Z')

  await processImage(item, options, {
    now,
    sharp() {
      throw new Error('sharp should not be called for skipped extensions')
    }
  })

  const expectedHash = crypto.createHash('md5').update(Buffer.from('<svg></svg>')).digest('hex').slice(0, 8)

  assert.strictEqual(item.fileName, `blog/2026/06/${expectedHash}.svg`)
  assert.strictEqual(item.extname, '.svg')
}

function testRendersDatePathTemplate() {
  const now = new Date('2026-06-30T09:57:07Z')

  assert.strictEqual(renderPathTemplate('blog/{year}/{month}/{day}/', now), 'blog/2026/06/30')
  assert.strictEqual(renderPathTemplate('/{year}//{month}/', now), '2026/06')
}

async function main() {
  await testConvertsToWebpAndHashesConvertedContent()
  await testSkipsConfiguredExtensionsButStillHashes()
  testRendersDatePathTemplate()
  console.log('processor tests passed')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})

