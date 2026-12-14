// npm run serve: serves the static export (static/) on http://localhost:8080, the way
// Cloudflare Pages will: folder index pages, 404.html with a 404 status, gzip for
// text and the cache rules from static/_headers.
//
//   PORT  default 8080      DIR  default static
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.json': 'application/json',
	'.xml': 'application/xml; charset=utf-8',
	'.xsl': 'application/xml; charset=utf-8',
	'.txt': 'text/plain; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.webp': 'image/webp',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.ico': 'image/x-icon',
	'.woff2': 'font/woff2',
};

const cacheFor = (path) => {
	if (path.startsWith('/wp-content/themes/hearthwell/dist/chunks/')) return 'public, max-age=31536000, immutable';
	if (path.startsWith('/wp-content/') || path.startsWith('/wp-includes/')) return 'public, max-age=604800';
	return 'no-cache';
};

/**
 * Starts the server.
 *
 * @param {{port?: number, dir?: string, quiet?: boolean}} options
 * @returns {Promise<import('node:http').Server>}
 */
export function serve({ port = Number(process.env.PORT || 8080), dir = join(root, process.env.DIR || 'static'), quiet = false } = {}) {
	const server = createServer((req, res) => {
		const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
		let file = normalize(join(dir, path));
		if (!file.startsWith(dir)) {
			res.writeHead(403).end();
			return;
		}
		if (existsSync(file) && statSync(file).isDirectory()) {
			if (!path.endsWith('/')) {
				res.writeHead(301, { Location: path + '/' }).end();
				return;
			}
			file = join(file, 'index.html');
		}
		let status = 200;
		if (!existsSync(file)) {
			status = 404;
			file = join(dir, '404.html');
		}
		let body = readFileSync(file);
		const type = TYPES[extname(file)] || 'application/octet-stream';
		const headers = { 'Content-Type': type, 'Cache-Control': status === 200 ? cacheFor(path) : 'no-cache', 'X-Content-Type-Options': 'nosniff' };
		if (/text|javascript|json|xml|svg/.test(type) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
			body = gzipSync(body);
			headers['Content-Encoding'] = 'gzip';
			headers.Vary = 'Accept-Encoding';
		}
		headers['Content-Length'] = body.length;
		res.writeHead(status, headers);
		res.end(req.method === 'HEAD' ? undefined : body);
	});
	return new Promise((resolve) =>
		server.listen(port, () => {
			if (!quiet) console.log(`Serving ${dir.replace(root + '/', '')}/ on http://localhost:${port}`);
			resolve(server);
		})
	);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	if (!existsSync(join(root, process.env.DIR || 'static', 'index.html'))) {
		console.error('No static export yet. Run: npm run export');
		process.exit(1);
	}
	serve();
}
