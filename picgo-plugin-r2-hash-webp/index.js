const { normalizeOptions, processOutput } = require('./lib/processor')

const PLUGIN_NAME = 'picgo-plugin-r2-hash-webp'

function getRawConfig(ctx) {
  return ctx.getConfig(PLUGIN_NAME) || {}
}

function pluginConfig(ctx) {
  const current = normalizeOptions(getRawConfig(ctx))

  return [
    {
      name: 'pathTemplate',
      type: 'input',
      default: current.pathTemplate,
      message: 'Object path template. Supported: {year}, {month}, {day}. Empty means filename only.'
    },
    {
      name: 'hashAlgorithm',
      type: 'list',
      default: current.hashAlgorithm,
      choices: ['sha256', 'md5', 'sha1'],
      message: 'Hash algorithm'
    },
    {
      name: 'hashLength',
      type: 'input',
      default: String(current.hashLength),
      message: 'Hash length. Use 0 for full hash.'
    },
    {
      name: 'quality',
      type: 'input',
      default: String(current.quality),
      message: 'WebP quality, 1-100. Ignored when lossless is enabled.'
    },
    {
      name: 'effort',
      type: 'input',
      default: String(current.effort),
      message: 'WebP effort, 0-6. Higher is slower and smaller.'
    },
    {
      name: 'lossless',
      type: 'confirm',
      default: current.lossless,
      message: 'Use WebP lossless mode?'
    },
    {
      name: 'skipExtensions',
      type: 'input',
      default: current.skipExtensions.join(','),
      message: 'Extensions to skip conversion, comma separated. They are still hash-renamed.'
    },
    {
      name: 'failOnError',
      type: 'confirm',
      default: current.failOnError,
      message: 'Stop upload if conversion or renaming fails?'
    }
  ]
}

function notify(ctx, title, err) {
  const message = err && err.message ? err.message : String(err)

  if (ctx.log && ctx.log.error) {
    ctx.log.error(`[${PLUGIN_NAME}] ${message}`)
  }

  if (ctx.emit) {
    ctx.emit('notification', {
      title,
      body: message,
      text: ''
    })
  }
}

module.exports = ctx => {
  const register = () => {
    ctx.helper.beforeUploadPlugins.register('r2-hash-webp', {
      async handle(ctx) {
        const options = normalizeOptions(getRawConfig(ctx))

        try {
          await processOutput(ctx, options)
          return ctx
        } catch (err) {
          notify(ctx, 'PicGo WebP/hash failed', err)
          throw err
        }
      }
    })
  }

  return {
    register,
    config: pluginConfig
  }
}

