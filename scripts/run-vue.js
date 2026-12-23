const { spawn } = require('child_process')
const path = require('path')

// Vue CLI 4 and webpack 4 fail on Node 17+ unless the legacy OpenSSL provider is enabled.
// Node 16 does not accept --openssl-legacy-provider, so add it only on newer Node.
const major = parseInt(process.versions.node.split('.')[0], 10)
if (major >= 17) {
  const current = process.env.NODE_OPTIONS || ''
  if (!current.includes('--openssl-legacy-provider')) {
    process.env.NODE_OPTIONS = (current + ' --openssl-legacy-provider').trim()
  }
}

const cli = path.join(__dirname, '..', 'node_modules', '@vue', 'cli-service', 'bin', 'vue-cli-service.js')
const child = spawn(process.execPath, [cli].concat(process.argv.slice(2)), {
  stdio: 'inherit',
  env: process.env
})

child.on('exit', function (code) {
  process.exit(code == null ? 1 : code)
})
