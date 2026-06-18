'use strict';

// Produce the extension's toolbar/store icons by downscaling logo.jpg to the
// sizes Chrome wants (16/48/128). logo.jpg is the single source of truth.

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const LOGO = path.join(__dirname, '..', 'logo.jpg');
const SIZES = [16, 48, 128];

async function generateIcons(dir) {
	fs.mkdirSync(dir, { recursive: true });
	await Promise.all(
		SIZES.map((size) =>
			sharp(LOGO)
				.resize(size, size, { fit: 'cover' })
				.png()
				.toFile(path.join(dir, `icon${size}.png`))
		)
	);
}

module.exports = { generateIcons };

// Allow running directly: `node scripts/generate-icons.js [outDir]`
if (require.main === module) {
	generateIcons(process.argv[2] || path.join('dist', 'icons')).then(() =>
		console.log('Icons generated.')
	);
}
