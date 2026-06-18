'use strict';

const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const { generateIcons } = require('./scripts/generate-icons');

// Generate the red-circle PNG icons into dist/icons after each emit (webpack's
// output.clean would otherwise wipe pre-generated files).
class GenerateIconsPlugin {
	apply(compiler) {
		compiler.hooks.afterEmit.tapPromise('GenerateIcons', () =>
			generateIcons(path.resolve(__dirname, 'dist', 'icons'))
		);
	}
}

module.exports = (_env, argv) => ({
	entry: {
		background: './src/background.ts',
		content: './src/content.ts',
		inject: './src/inject.ts',
		devtools: './src/devtools.ts',
		panel: './src/panel.tsx',
	},
	output: {
		path: path.resolve(__dirname, 'dist'),
		filename: '[name].js',
		clean: true,
	},
	resolve: {
		extensions: ['.tsx', '.ts', '.js'],
		// Source uses explicit '.js' import specifiers (NodeNext style) that map to
		// '.ts'/'.tsx' files; teach webpack to resolve them.
		extensionAlias: { '.js': ['.ts', '.tsx', '.js'] },
	},
	module: {
		rules: [
			{ test: /\.tsx?$/, use: 'ts-loader', exclude: /node_modules/ },
			// Images referenced from CSS (url(...)) are emitted as static assets.
			{
				test: /\.(png|jpe?g|gif|svg)$/,
				type: 'asset/resource',
				generator: { filename: '[name][ext]' },
			},
			{
				test: /\.css$/,
				use: [
					MiniCssExtractPlugin.loader,
					{
						loader: 'css-loader',
						// `auto` scopes only *.module.css; plain .css (global.css) stays global.
						// `namedExport: false` keeps the default-export class map (`import s from …`).
						options: {
							modules: {
								auto: true,
								namedExport: false,
								exportLocalsConvention: 'as-is',
								localIdentName: '[name]__[local]___[hash:base64:4]',
							},
						},
					},
				],
			},
		],
	},
	// Don't minify: some functions are stringified (Function.prototype.toString)
	// and eval'd in the inspected page via devtools; keeping them readable and
	// self-contained avoids any surprise from mangling.
	optimization: { minimize: false },
	plugins: [
		// Extract the panel's CSS into a static dist/panel.css (linked from
		// panel.html) instead of injecting it at runtime — CSP-safe, no FOUC.
		new MiniCssExtractPlugin({ filename: '[name].css' }),
		new CopyPlugin({
			patterns: [
				{ from: 'src/manifest.json', to: 'manifest.json' },
				{ from: 'src/panel.html', to: 'panel.html' },
				{ from: 'src/devtools.html', to: 'devtools.html' },
			],
		}),
		new GenerateIconsPlugin(),
	],
	// 'eval'-based devtools violate the extension CSP; use a CSP-safe map (or none).
	devtool: argv.mode === 'production' ? false : 'inline-source-map',
	performance: { hints: false },
});
