// Constants and pure helpers shared across the panel components.

import type { Reason } from '../messages.js';

export const PREBID_ICON =
	'<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">' +
	'<path d="M12 1.7l8.9 5.15v10.3L12 22.3l-8.9-5.15V6.85z" fill="#f60"/>' +
	'<path d="M12 6.4l4.85 2.8v5.6L12 17.6l-4.85-2.8V9.2z" fill="#fff" fill-opacity=".85"/></svg>';
export const GPT_ICON =
	'<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">' +
	'<rect x="2" y="5" width="20" height="14" rx="2" fill="#4285f4"/>' +
	'<rect x="5" y="8.5" width="10" height="2.5" rx="1.25" fill="#fff" fill-opacity=".9"/>' +
	'<rect x="5" y="13" width="6" height="2.5" rx="1.25" fill="#fff" fill-opacity=".7"/></svg>';

export const HARD_REFRESH_HELP =
	'Counts every reload of the same page — automatic (meta refresh, ' +
	'location.href/replace, location.reload) as well as manual (F5 / Ctrl-R / ' +
	'the reload button). Navigating to a different page, or a hard refresh ' +
	'(Shift held while reloading), resets it as a clean slate.';

export const REASON_LABELS: Record<Reason, string> = {
	'iframe-src': 'iframe src',
	script: 'script',
};

export const ONETAG_RE = /onetag/i;
export const isOnetagBidder = (b: string): boolean => b.trim().toLowerCase() === 'onetag';

export function trimUrl(url: string, max = 72): string {
	if (url.length <= max) return url;
	const head = Math.ceil((max - 1) / 2);
	const tail = Math.floor((max - 1) / 2);
	return `${url.slice(0, head)}…${url.slice(url.length - tail)}`;
}

export function formatDuration(ms: number): string {
	const s = ms / 1000;
	return s < 90 ? `${Math.round(s)}s` : `${Math.round(s / 60)}m`;
}
