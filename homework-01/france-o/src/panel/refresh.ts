// Tracks page reloads vs navigations, entirely panel-side, from href
// (origin+pathname) and document identity (performance.timeOrigin). Same page +
// new document = a captured reload (keep the previous load's auctions / GPT
// renders); different page (or hard refresh) = reset. State lives here in the
// panel (which survives page reloads), so it doesn't depend on the SW.

import type { GptInfo, GptSlot, IntegrationInfo, PrebidAuction, PrebidInfo } from './types.js';

const MAX_HISTORY = 10;
const MAX_INTERVALS = 12;

export interface RefreshTracker {
	// Per previous page-load (oldest first):
	auctionHistory: PrebidAuction[][];
	gptHistory: GptSlot[][];
	refreshCount: number;
	refreshIntervals: number[]; // ms between consecutive reload documents
	detect(info: IntegrationInfo): void;
	avgIntervalMs(): number | null;
}

const pageKey = (href: string): string => {
	try {
		const u = new URL(href);
		return u.origin + u.pathname;
	} catch {
		return href;
	}
};

const gptParticipated = (s: GptSlot): boolean => s.rendered || s.isEmpty === true || !!s.hbBidder;

export function createRefreshTracker(): RefreshTracker {
	let lastLoadId: number | null = null;
	let lastPageKey: string | null = null;
	let lastPrebid: PrebidInfo | null = null;
	let lastGpt: GptInfo | null = null;
	let prevDocLoadId: number | null = null;

	const t: RefreshTracker = {
		auctionHistory: [],
		gptHistory: [],
		refreshCount: 0,
		refreshIntervals: [],

		detect(info: IntegrationInfo): void {
			const key = pageKey(info.href);
			const docChanged = info.loadId !== lastLoadId;
			const pageChanged = lastPageKey !== null && lastPageKey !== key;

			if (lastLoadId !== null && (docChanged || pageChanged)) {
				if (pageChanged || info.hardReload) {
					// New page, or a hard refresh (clean slate).
					t.auctionHistory.length = 0;
					t.gptHistory.length = 0;
					t.refreshIntervals.length = 0;
					t.refreshCount = 0;
				} else {
					// Same page, new document => a normal reload: keep the previous load.
					const auctioned = lastPrebid?.auctions ?? [];
					if (auctioned.length) {
						t.auctionHistory.push(auctioned);
						while (t.auctionHistory.length > MAX_HISTORY) t.auctionHistory.shift();
					}
					const rendered = lastGpt?.slots.filter(gptParticipated) ?? [];
					if (rendered.length) {
						t.gptHistory.push(rendered);
						while (t.gptHistory.length > MAX_HISTORY) t.gptHistory.shift();
					}
					t.refreshCount++;
					if (prevDocLoadId !== null) {
						const interval = info.loadId - prevDocLoadId;
						if (interval > 0) {
							t.refreshIntervals.push(interval);
							while (t.refreshIntervals.length > MAX_INTERVALS) t.refreshIntervals.shift();
						}
					}
				}
			}
			if (docChanged) prevDocLoadId = info.loadId;
			lastLoadId = info.loadId;
			lastPageKey = key;
			lastPrebid = info.prebid;
			lastGpt = info.gpt;
		},

		avgIntervalMs(): number | null {
			if (!t.refreshIntervals.length) return null;
			return t.refreshIntervals.reduce((a, b) => a + b, 0) / t.refreshIntervals.length;
		},
	};
	return t;
}
