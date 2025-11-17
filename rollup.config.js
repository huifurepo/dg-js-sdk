import babel from '@rollup/plugin-babel';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import terser from '@rollup/plugin-terser';

export default {
  input: 'src/index.js',
  output: [
    {
      file: 'dist/dg-js-sdk.js',
      format: 'umd',
      name: 'HFPay',
      sourcemap: true,
    },
    {
      file: 'dist/dg-js-sdk.min.js',
      format: 'umd',
      name: 'HFPay',
      plugins: [terser()],
      sourcemap: true,
    },
    {
      file: 'dist/dg-js-sdk.esm.js',
      format: 'es',
      sourcemap: true,
    },
  ],
  plugins: [
    resolve(),
    commonjs(),
    babel({
      babelHelpers: 'bundled',
      exclude: 'node_modules/**',
    }),
  ],
};
