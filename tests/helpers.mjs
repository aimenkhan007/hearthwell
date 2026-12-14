// Shared helpers: the list of exported pages comes from the XML sitemap.
export async function sitemapPaths(request) {
	const index = await (await request.get('/wp-sitemap.xml')).text();
	const maps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
	const paths = [];
	for (const map of maps) {
		const xml = await (await request.get(map)).text();
		paths.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
	}
	return paths;
}

export const KEY_PAGES = ['/', '/kitchen-remodeling/', '/estimate/', '/contact/', '/projects/', '/projects/wren-hollow-spa-bathroom/', '/service-areas/merrow-park/', '/financing/', '/contact/thanks/'];
