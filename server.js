const path = require('path');

process.chdir(__dirname);

require('dotenv').config({ path: path.join(__dirname, '.env') });

const port = process.env.PORT || 3000;
process.env.PORT = port;

// Use node to run next directly — avoids permission issues with .bin symlinks
require(path.join(__dirname, 'node_modules', 'next', 'dist', 'bin', 'next-start'));
