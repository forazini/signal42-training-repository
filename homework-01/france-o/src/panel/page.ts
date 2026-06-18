// Functions that are stringified (Function.prototype.toString) and run INSIDE
// the inspected page via chrome.devtools.inspectedWindow.eval. They must stay
// self-contained: no module-scope references, no value imports — only page
// globals and their own locals. (Type-only imports are erased at compile time.)

import type { PrebidAdUnit } from './types.js';

// `inspect()` is the DevTools command-line API, injected as a bare global into
// the eval scope (NOT a property of window), so it must be called bare.
declare function inspect(node: unknown): void;

// Reads page-level Prebid / GPT / overview state and returns a plain,
// JSON-serializable object. The flags it reads (window.__otHardReload,
// window.__otGptLog) are maintained by the MAIN-world inject script.
export function collectIntegration(): unknown {
	const w = window as any;
	const host = location.hostname;
	const href = location.href;
	const loadId = performance.timeOrigin;
	const hardReload = !!w.__otHardReload;

	let dcl: number | null = null;
	let load: number | null = null;
	try {
		const nav = performance.getEntriesByType('navigation')[0] as any;
		if (nav) {
			dcl = nav.domContentLoadedEventEnd ? Math.round(nav.domContentLoadedEventEnd) : null;
			load = nav.loadEventEnd ? Math.round(nav.loadEventEnd) : null;
		}
	} catch {
		/* ignore */
	}
	const overview = {
		domain: host,
		origin: location.origin,
		adsTxt: `${location.origin}/ads.txt`,
		https: location.protocol === 'https:',
		iframes: document.querySelectorAll('iframe').length,
		consent: {
			tcf: typeof w.__tcfapi === 'function',
			usp: typeof w.__uspapi === 'function',
			gpp: typeof w.__gpp === 'function',
		},
		dcl,
		load,
	};

	if (host === 'local.onetag.net') {
		return { host, href, loadId, hardReload, overview, local: true, prebid: null, gpt: null };
	}

	const safe = (fn: () => any, dflt: any): any => {
		try {
			const v = fn();
			return v == null ? dflt : v;
		} catch {
			return dflt;
		}
	};

	// ---- Prebid -----------------------------------------------------------
	let prebid: any = null;
	{
		const names: string[] = w._pbjsGlobals || (w.pbjs ? ['pbjs'] : []);
		let pbjs: any = null;
		for (const name of names) {
			const g = w[name];
			if (g && typeof g.getEvents === 'function') {
				pbjs = g;
				break;
			}
		}
		if (pbjs) {
			const events: any[] = safe(() => pbjs.getEvents(), []);
			const responses: any = safe(() => pbjs.getBidResponses(), {});
			const winning: any[] = safe(() => pbjs.getAllWinningBids(), []);
			const noBids: any = safe(() => (pbjs.getNoBids ? pbjs.getNoBids() : {}), {});
			const adUnitsCfg: any[] = safe(() => pbjs.adUnits || [], []);
			const cfg: any = safe(() => (pbjs.getConfig ? pbjs.getConfig() : {}), {});

			const wonAdIds: Record<string, boolean> = {};
			winning.forEach((b) => {
				if (b && b.adId) wonAdIds[b.adId] = true;
			});
			const countEvents = (type: string): number =>
				events.filter((e) => e && e.eventType === type).length;

			const units: Record<string, PrebidAdUnit> = {};
			const unit = (code: string): PrebidAdUnit =>
				(units[code] = units[code] || {
					code,
					floor: null,
					bids: [],
					alive: !!document.getElementById(code),
				});

			adUnitsCfg.forEach((u) => {
				if (u && u.code) unit(u.code);
			});

			Object.keys(responses).forEach((code) => {
				const bids: any[] = (responses[code] && responses[code].bids) || [];
				bids.forEach((b) => {
					const floor =
						b && b.floorData && b.floorData.floorValue != null ? b.floorData.floorValue : null;
					const u = unit(code);
					if (floor != null && u.floor == null) u.floor = floor;
					u.bids.push({
						bidder: b.bidderCode || b.bidder || '?',
						cpm: typeof b.cpm === 'number' ? b.cpm : null,
						currency: b.currency || null,
						size: b.width && b.height ? b.width + 'x' + b.height : null,
						status: b.adId && wonAdIds[b.adId] ? 'won' : b.cpm > 0 ? 'bid' : 'no-bid',
						statusMessage: b.statusMessage || null,
						floor,
						timeToRespond: typeof b.timeToRespond === 'number' ? b.timeToRespond : null,
					});
				});
			});

			Object.keys(noBids).forEach((code) => {
				const arr: any[] =
					(noBids[code] && noBids[code].bids) || (Array.isArray(noBids[code]) ? noBids[code] : []);
				arr.forEach((b) => {
					unit(code).bids.push({
						bidder: b.bidder || b.bidderCode || '?',
						cpm: null,
						currency: null,
						size: null,
						status: 'no-bid',
						statusMessage: b.statusMessage || 'No bid',
						floor: null,
						timeToRespond: null,
					});
				});
			});

			// Keep the last-known state of units not in the latest auction (a new
			// auction's getBidResponses only returns the units that took part).
			const store: Record<string, PrebidAdUnit> = (w.__otPbUnits = w.__otPbUnits || {});
			for (const code of Object.keys(units)) {
				const cur = units[code];
				if (cur.bids.length > 0 || !store[code]) store[code] = cur;
				else store[code].alive = cur.alive;
			}

			// Per-auction history from the event log (each auctionEnd carries its bids).
			const mapBid = (b: any, won: boolean): any => {
				const floor = b.floorData && b.floorData.floorValue != null ? b.floorData.floorValue : null;
				return {
					bidder: b.bidderCode || b.bidder || '?',
					cpm: typeof b.cpm === 'number' ? b.cpm : null,
					currency: b.currency || null,
					size: b.width && b.height ? `${b.width}x${b.height}` : null,
					status: won ? 'won' : b.cpm > 0 ? 'bid' : 'no-bid',
					statusMessage: b.statusMessage || null,
					floor,
					timeToRespond: typeof b.timeToRespond === 'number' ? b.timeToRespond : null,
				};
			};
			const auctions: any[] = [];
			for (const ev of events) {
				if (!ev || ev.eventType !== 'auctionEnd') continue;
				const a = ev.args || {};
				const um: Record<string, PrebidAdUnit> = {};
				const u = (code: string): PrebidAdUnit =>
					um[code] ||
					(um[code] = { code, floor: null, bids: [], alive: !!document.getElementById(code) });
				(a.adUnitCodes || []).forEach((c: string) => {
					if (c) u(c);
				});
				(a.bidsReceived || []).forEach((b: any) => {
					if (!b || !b.adUnitCode) return;
					const unitObj = u(b.adUnitCode);
					const m = mapBid(b, !!(b.adId && wonAdIds[b.adId]));
					if (m.floor != null && unitObj.floor == null) unitObj.floor = m.floor;
					unitObj.bids.push(m);
				});
				(a.noBids || []).forEach((b: any) => {
					if (!b || !b.adUnitCode) return;
					u(b.adUnitCode).bids.push({
						bidder: b.bidder || b.bidderCode || '?',
						cpm: null,
						currency: null,
						size: null,
						status: 'no-bid',
						statusMessage: b.statusMessage || 'No bid',
						floor: null,
						timeToRespond: typeof b.timeToRespond === 'number' ? b.timeToRespond : null,
					});
				});
				auctions.push({
					id: String(a.auctionId || auctions.length + 1),
					time: a.timestamp || a.auctionEnd || 0,
					adUnits: Object.keys(um).map((k) => um[k]),
				});
			}

			// Fallback when the event log is empty/unavailable: rebuild auctions from
			// getBidResponses()/getNoBids() grouped by auctionId.
			if (!auctions.length) {
				const byAuction: Record<string, Record<string, PrebidAdUnit>> = {};
				const aTime: Record<string, number> = {};
				const grp = (aid: string, code: string): PrebidAdUnit => {
					const g = byAuction[aid] || (byAuction[aid] = {});
					return (
						g[code] ||
						(g[code] = { code, floor: null, bids: [], alive: !!document.getElementById(code) })
					);
				};
				Object.keys(responses).forEach((code) => {
					const bids: any[] = (responses[code] && responses[code].bids) || [];
					bids.forEach((b) => {
						const aid = String(b.auctionId || 'current');
						if (!aTime[aid] && b.requestTimestamp) aTime[aid] = b.requestTimestamp;
						const unitObj = grp(aid, code);
						const floor =
							b.floorData && b.floorData.floorValue != null ? b.floorData.floorValue : null;
						if (floor != null && unitObj.floor == null) unitObj.floor = floor;
						unitObj.bids.push(mapBid(b, !!(b.adId && wonAdIds[b.adId])));
					});
				});
				Object.keys(noBids).forEach((code) => {
					const arr: any[] =
						(noBids[code] && noBids[code].bids) || (Array.isArray(noBids[code]) ? noBids[code] : []);
					arr.forEach((b) => {
						const aid = String(b.auctionId || 'current');
						grp(aid, code).bids.push({
							bidder: b.bidder || b.bidderCode || '?',
							cpm: null,
							currency: null,
							size: null,
							status: 'no-bid',
							statusMessage: b.statusMessage || 'No bid',
							floor: null,
							timeToRespond: typeof b.timeToRespond === 'number' ? b.timeToRespond : null,
						});
					});
				});
				for (const aid of Object.keys(byAuction)) {
					auctions.push({
						id: aid,
						time: aTime[aid] || 0,
						adUnits: Object.keys(byAuction[aid]).map((k) => byAuction[aid][k]),
					});
				}
			}

			prebid = {
				version: pbjs.version || '?',
				bidderTimeout: cfg.bidderTimeout != null ? cfg.bidderTimeout : null,
				currency: (cfg.currency && cfg.currency.adServerCurrency) || null,
				floorsModule: !!cfg.floors,
				auctionCount: countEvents('auctionEnd'),
				timeoutCount: countEvents('bidTimeout'),
				rejectedCount: countEvents('bidRejected'),
				winningCount: winning.length,
				adUnits: Object.keys(store).map((k) => store[k]),
				auctions: auctions.slice(-30),
			};
		}
	}

	// ---- Google Publisher Tag --------------------------------------------
	let gpt: any = null;
	{
		const gt = w.googletag;
		if (gt && typeof gt.pubads === 'function' && gt.apiReady) {
			const log: any = w.__otGptLog || {};
			const slots: any[] = safe(() => gt.pubads().getSlots(), []);
			const gslots = slots.map((s) => {
				const id = safe(() => s.getSlotElementId(), null);
				const tget = (k: string): string | null => {
					try {
						const v = s.getTargeting(k);
						return v && v.length ? v[0] : null;
					} catch {
						return null;
					}
				};
				const resp = safe(() => s.getResponseInformation(), null);
				const ev = id && log[id] ? log[id] : null;
				const hbBidder = tget('hb_bidder');
				const onetag =
					(!!hbBidder && hbBidder.toLowerCase() === 'onetag') || tget('hb_bidder_onetag') != null;
				const sizes: any[] = safe(() => s.getSizes(), []);
				const sizeStr = sizes
					.map((z: any) => {
						if (typeof z === 'string') return z;
						try {
							return `${z.getWidth()}x${z.getHeight()}`;
						} catch {
							return null;
						}
					})
					.filter(Boolean)
					.join(', ');
				return {
					elementId: id,
					adUnitPath: safe(() => s.getAdUnitPath(), '?'),
					sizes: sizeStr || null,
					hbBidder,
					hbPb: tget('hb_pb'),
					onetag,
					rendered: !!(resp || (ev && !ev.isEmpty)),
					isEmpty: ev ? ev.isEmpty : null,
					renderedSize: ev ? ev.size : null,
					advertiserId: resp ? resp.advertiserId : ev ? ev.advertiserId : null,
					lineItemId: resp ? resp.lineItemId : ev ? ev.lineItemId : null,
					creativeId: resp ? resp.creativeId : ev ? ev.creativeId : null,
					campaignId: resp ? resp.campaignId : ev ? ev.campaignId : null,
					alive: id ? !!document.getElementById(id) : false,
				};
			});
			gpt = { version: safe(() => gt.getVersion(), '?'), slotCount: gslots.length, slots: gslots };
		}
	}

	return { host, href, loadId, hardReload, overview, local: false, prebid, gpt };
}

// Find the ad's <iframe> and reveal it in the Elements panel via inspect().
export function findAndInspect(targetUrl: string): boolean {
	const norm = (u: string | null): string | null => {
		if (!u) return null;
		try {
			return new URL(u, document.baseURI).href;
		} catch {
			return null;
		}
	};
	const target = norm(targetUrl);
	const iframes = Array.prototype.slice.call(
		document.querySelectorAll('iframe')
	) as HTMLIFrameElement[];

	const hasOnetagScript = (frame: HTMLIFrameElement): boolean => {
		try {
			const doc = frame.contentDocument;
			if (!doc) return false;
			return Array.prototype.some.call(
				doc.querySelectorAll('script[src]'),
				(s: HTMLScriptElement) => /onetag-sys\.com|onetag\.net/i.test(s.getAttribute('src') || '')
			);
		} catch {
			return false;
		}
	};
	const liveLocation = (frame: HTMLIFrameElement): string | null => {
		try {
			return frame.contentWindow ? frame.contentWindow.location.href : null;
		} catch {
			return null;
		}
	};

	let match: HTMLIFrameElement | undefined;
	if (target) {
		match = iframes.find((f) => {
			const r = norm(f.getAttribute('src'));
			return !!r && (r === target || r.indexOf(target) === 0 || target.indexOf(r) === 0);
		});
	}
	if (!match && target) match = iframes.find((f) => liveLocation(f) === target);
	if (!match) match = iframes.find(hasOnetagScript);
	if (!match) {
		match = iframes.find((f) => {
			const sd = f.getAttribute('srcdoc');
			return !!sd && /onetag-sys\.com|onetag\.net/i.test(sd);
		});
	}
	if (!match && target) {
		let origin = '';
		try {
			origin = new URL(target).origin;
		} catch {
			/* ignore */
		}
		const sameOrigin = iframes.filter((f) => {
			const r = norm(f.getAttribute('src'));
			try {
				return !!r && new URL(r).origin === origin;
			} catch {
				return false;
			}
		});
		if (sameOrigin.length === 1) match = sameOrigin[0];
	}

	if (!match) return false;
	try {
		match.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
	} catch {
		/* ignore */
	}
	inspect(match);
	return true;
}

// Reveal a GPT slot element by id — prefer the first iframe inside it (the
// container div can have a different stacking context, hiding the overlay).
export function inspectById(id: string): boolean {
	const el = document.getElementById(id);
	if (!el) return false;
	const target: Element = el.querySelector('iframe') || el;
	target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
	inspect(target);
	return true;
}
