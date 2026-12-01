import { VueLoaderPlugin } from 'vue-loader'
import PugPlugin from 'pug-plugin'
import Webpack from 'webpack'
import path from 'path'
import fs from 'fs'

const reloadTokenPath = path.join(__dirname, 'novels-reader-crx/reload-token.json')

module.exports = (env, argv) => {
  const isDevelopment = argv?.mode !== 'production'

  if(!isDevelopment && fs.existsSync(reloadTokenPath)) {
    fs.rmSync(reloadTokenPath)
  }

  return {
    entry: {
      'content': './src/js/content.js',
      'background': './src/js/background.js',
      'options': './src/js/options.js',
      'html/options': './src/pug/options.pug'
    },
    resolve: {
      modules: [
        path.resolve(__dirname, 'src/js'),
        'node_modules'
      ]
    },
    output: {
      filename: '[name].js',
      path: path.join(__dirname, 'novels-reader-crx'),
    },
    devtool: 'source-map',
    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          loader: 'babel-loader'
        },
        {
          test: /\.pug$/,
          oneOf: [
            {
              resourceQuery: /^\?vue/u,
              loader: PugPlugin.loader,
              options: {
                method: 'html',
              },
            },
            {
              loader: PugPlugin.loader,
              options: {
                method: 'compile',
              },
            },
          ],
        },
        {
          test: /\.vue$/,
          loader: 'vue-loader',
          options: {
            // <style> を文字列として component.styles に格納させる (Shadow DOM へ手動注入するため)
            customElement: /NovelInfoPanel\.vue$/
          }
        },
        {
          test: /\.css$/,
          use: ['css-loader']
        },
        {
          test: /\.sass$/,
          exclude: /novel-info-panel\.sass$/,
          use: [
            'css-loader',
            'postcss-loader',
            {
              loader: 'sass-loader',
              options: {
                sassOptions: {
                  syntax: 'indented',
                  indentedSyntax: true
                }
              }
            }
          ],
        },
        {
          test: /novel-info-panel\.sass$/,
          use: ['raw-loader', 'postcss-loader', 'sass-loader'],
        },
      ]
    },
    plugins: [
      new Webpack.ProvidePlugin({
        $: 'jquery',
        jQuery: 'jquery'
      }),
      new Webpack.DefinePlugin({
        __DEV__: JSON.stringify(isDevelopment),
        __VUE_OPTIONS_API__: JSON.stringify(true),
        __VUE_PROD_DEVTOOLS__: JSON.stringify(false),
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: JSON.stringify(false)
      }),
      ...(isDevelopment ? [{
        apply: (compiler) => {
          compiler.hooks.thisCompilation.tap('DevReloadTokenPlugin', (compilation) => {
            const token = JSON.stringify({ token: Date.now() })
            compilation.emitAsset('reload-token.json', new Webpack.sources.RawSource(token))
          })
        }
      }] : []),
      new VueLoaderPlugin(),
      new PugPlugin({
        pretty: true,
        extractCss: {
          filename: 'css/[name].css'
        }
      })
    ]
  }
}
