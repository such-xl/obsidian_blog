const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const DEFAULT_OPTIONS = {
  pathTemplate: '{year}/{month}',
  hashAlgorithm: 'sha256',
  hashLength: 12,
  quality: 88,
  effort: 4,
  lossless: false,
  skipExtensions: ['.gif', '.svg'],
  failOnError: true
}

function parseInteger(value, fallback, min, max) {
  const parsed = Number.parseInt(value, 10)

  if (!Number.isFinite(parsed)) {
    return fallback
  }

  return Math.min(Math.max(parsed, min), max)
}

function parseBoolean(value, fallback) {
  if (typeof value === 'boolean') {
    return value
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()

    if (['true', '1', 'yes', 'y', 'on'].includes(normalized)) {
      return true
    }

    if (['false', '0', 'no', 'n', 'off'].includes(normalized)) {
      return false
    }
  }

  return fallback
}

function normalizeExtname(extname) {
  if (!extname) {
    return ''
  }

  const ext = String(extname).trim().toLowerCase()
  return ext.startsWith('.') ? ext : `.${ext}`
}

function parseSkipExtensions(value) {
  const raw = Array.isArray(value) ? value : String(value || '').split(',')

  return raw
    .map(item => normalizeExtname(item))
    .filter(Boolean)
}

function normalizeOptions(raw = {}) {
  const hashAlgorithm = crypto.getHashes().includes(raw.hashAlgorithm)
    ? raw.hashAlgorithm
    : DEFAULT_OPTIONS.hashAlgorithm

  return {
    pathTemplate: typeof raw.pathTemplate === 'string'
      ? raw.pathTemplate.trim()
      : DEFAULT_OPTIONS.pathTemplate,
    hashAlgorithm,
    hashLength: parseInteger(raw.hashLength, DEFAULT_OPTIONS.hashLength, 0, 128),
    quality: parseInteger(raw.quality, DEFAULT_OPTIONS.quality, 1, 100),
    effort: parseInteger(raw.effort, DEFAULT_OPTIONS.effort, 0, 6),
    lossless: parseBoolean(raw.lossless, DEFAULT_OPTIONS.lossless),
    skipExtensions: parseSkipExtensions(raw.skipExtensions || DEFAULT_OPTIONS.skipExtensions),
    failOnError: parseBoolean(raw.failOnError, DEFAULT_OPTIONS.failOnError)
  }
}

function pad2(value) {
  return String(value).padStart(2, '0')
}

function renderPathTemplate(template, now = new Date()) {
  if (!template) {
    return ''
  }

  const rendered = template
    .replace(/\{year\}/g, String(now.getFullYear()))
    .replace(/\{month\}/g, pad2(now.getMonth() + 1))
    .replace(/\{day\}/g, pad2(now.getDate()))

  return rendered
    .replace(/\\/g, '/')
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/{2,}/g, '/')
}

function getItemExtname(item) {
  return normalizeExtname(item.extname || path.extname(item.fileName || item.path || ''))
}

function getItemBuffer(item) {
  if (Buffer.isBuffer(item.buffer)) {
    return item.buffer
  }

  if (item.buffer && item.buffer.type === 'Buffer' && Array.isArray(item.buffer.data)) {
    return Buffer.from(item.buffer.data)
  }

  if (typeof item.base64Image === 'string' && item.base64Image.length > 0) {
    const base64 = item.base64Image.replace(/^data:.*?;base64,/, '')
    return Buffer.from(base64, 'base64')
  }

  if (item.path && fs.existsSync(item.path)) {
    return fs.readFileSync(item.path)
  }

  throw new Error(`No image buffer found for ${item.fileName || item.path || 'unknown file'}`)
}

function createHashName(buffer, extname, options) {
  const fullHash = crypto
    .createHash(options.hashAlgorithm)
    .update(buffer)
    .digest('hex')
  const hash = options.hashLength > 0 ? fullHash.slice(0, options.hashLength) : fullHash

  return `${hash}${extname}`
}

function buildObjectKey(fileName, options, now) {
  const prefix = renderPathTemplate(options.pathTemplate, now)
  return prefix ? `${prefix}/${fileName}` : fileName
}

function getSharp(deps) {
  if (deps && deps.sharp) {
    return deps.sharp
  }

  return require('sharp')
}

async function convertToWebp(buffer, options, deps = {}) {
  const webpOptions = {
    effort: options.effort,
    lossless: options.lossless
  }

  if (!options.lossless) {
    webpOptions.quality = options.quality
  }

  const result = await getSharp(deps)(buffer)
    .rotate()
    .webp(webpOptions)
    .toBuffer({ resolveWithObject: true })

  if (Buffer.isBuffer(result)) {
    return {
      buffer: result,
      info: {}
    }
  }

  return {
    buffer: result.data,
    info: result.info || {}
  }
}

async function processImage(item, options, deps = {}) {
  const inputExtname = getItemExtname(item)
  const inputBuffer = getItemBuffer(item)
  const shouldConvert = inputExtname !== '.webp' && !options.skipExtensions.includes(inputExtname)
  let outputBuffer = inputBuffer
  let outputExtname = inputExtname || '.webp'
  let info = {}

  if (shouldConvert) {
    const converted = await convertToWebp(inputBuffer, options, deps)
    outputBuffer = converted.buffer
    outputExtname = '.webp'
    info = converted.info
  }

  const hashedFileName = createHashName(outputBuffer, outputExtname, options)
  const objectKey = buildObjectKey(hashedFileName, options, deps.now || new Date())

  item.buffer = outputBuffer
  delete item.base64Image
  item.fileName = objectKey
  item.extname = outputExtname

  if (info.width) {
    item.width = info.width
  }

  if (info.height) {
    item.height = info.height
  }

  return item
}

async function processOutput(ctx, options, deps = {}) {
  if (!Array.isArray(ctx.output)) {
    return ctx
  }

  for (const item of ctx.output) {
    try {
      await processImage(item, options, deps)
    } catch (err) {
      const name = item && (item.fileName || item.path) ? item.fileName || item.path : 'unknown file'
      const wrapped = new Error(`${name}: ${err.message}`)

      if (options.failOnError) {
        throw wrapped
      }

      if (ctx.log && ctx.log.warn) {
        ctx.log.warn(`[picgo-plugin-r2-hash-webp] ${wrapped.message}`)
      }
    }
  }

  return ctx
}

module.exports = {
  DEFAULT_OPTIONS,
  normalizeOptions,
  renderPathTemplate,
  processImage,
  processOutput
}

