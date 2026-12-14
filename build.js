import esbuild from 'esbuild'

const options = {
  entryPoints: ['src/index.js'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  outfile: 'dist/paradice.js',
  sourcemap: false,
  minify: false,
  logLevel: 'info',
}

if (process.argv.includes('--watch')) {
  const context = await esbuild.context(options)
  await context.watch()
} else {
  await esbuild.build(options)
}
