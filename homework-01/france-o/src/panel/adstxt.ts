// ads.txt (fetched once per domain) cross-referenced with OneTag's sellers.json
// (fetched once, globally). Results are cached objects mutated in place; the
// panel re-renders on its 1s tick, so completed fetches surface within ~1s.

export interface AdsTxtEntry {
	adSystem: string;
	publisherId: string;
	relationship: string; // DIRECT | RESELLER | …
}
export interface AdsTxt {
	status: 'loading' | 'done' | 'error';
	entries: AdsTxtEntry[];
}
export interface Seller {
	name?: string;
	domain?: string;
	type?: string; // PUBLISHER | INTERMEDIARY | BOTH
	confidential: boolean;
}
export type SellersData = { status: 'loading' | 'done' | 'error'; map: Map<string, Seller> };

const ONETAG_SELLERS_URL = 'https://www.onetag.net/sellers.json';
const adsTxtCache = new Map<string, AdsTxt>();
let sellers: SellersData | null = null;

export function getAdsTxt(domain: string): AdsTxt | null {
	return adsTxtCache.get(domain) ?? null;
}

export function ensureAdsTxt(domain: string, url: string): AdsTxt {
	const cached = adsTxtCache.get(domain);
	if (cached) return cached;
	const entry: AdsTxt = { status: 'loading', entries: [] };
	adsTxtCache.set(domain, entry);
	fetch(url, { credentials: 'omit' })
		.then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
		.then((text) => {
			entry.status = 'done';
			entry.entries = parseOnetagAdsTxt(text);
		})
		.catch(() => {
			entry.status = 'error';
		});
	return entry;
}

function parseOnetagAdsTxt(text: string): AdsTxtEntry[] {
	const out: AdsTxtEntry[] = [];
	for (const raw of text.split('\n')) {
		const line = raw.split('#')[0].trim();
		if (!line || line.includes('=')) continue; // skip blanks / variable records
		const parts = line.split(',').map((s) => s.trim());
		if (parts[0] && /onetag/i.test(parts[0])) {
			out.push({
				adSystem: parts[0],
				publisherId: parts[1] ?? '',
				relationship: (parts[2] ?? '').toUpperCase(),
			});
		}
	}
	return out;
}

export function ensureSellers(): SellersData {
	if (sellers) return sellers;
	const current: SellersData = { status: 'loading', map: new Map() };
	sellers = current;
	fetch(ONETAG_SELLERS_URL, { credentials: 'omit' })
		.then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
		.then((data: any) => {
			for (const s of data?.sellers ?? []) {
				if (s && s.seller_id != null) {
					current.map.set(String(s.seller_id), {
						name: s.name,
						domain: s.domain,
						type: s.seller_type,
						confidential: s.is_confidential === 1 || s.is_confidential === true,
					});
				}
			}
			current.status = 'done';
		})
		.catch(() => {
			current.status = 'error';
		});
	return current;
}
