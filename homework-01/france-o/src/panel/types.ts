// Page-level data the panel reads from the inspected window.

export interface PrebidBid {
	bidder: string;
	cpm: number | null;
	currency: string | null;
	size: string | null;
	status: 'won' | 'bid' | 'no-bid';
	statusMessage: string | null;
	floor: number | null;
	timeToRespond: number | null;
}

export interface PrebidAdUnit {
	code: string;
	floor: number | null;
	bids: PrebidBid[];
	// whether an element with id === code currently exists in the page.
	alive: boolean;
}

export interface PrebidAuction {
	id: string;
	time: number; // ms epoch (auction start)
	adUnits: PrebidAdUnit[];
}

export interface PrebidInfo {
	version: string;
	bidderTimeout: number | null;
	currency: string | null;
	floorsModule: boolean;
	auctionCount: number;
	timeoutCount: number;
	rejectedCount: number;
	winningCount: number;
	adUnits: PrebidAdUnit[]; // current state, latest per ad-unit code
	auctions: PrebidAuction[]; // every auction (auctionEnd), each with its units
}

export interface GptSlot {
	elementId: string | null;
	adUnitPath: string;
	sizes: string | null;
	hbBidder: string | null; // Prebid winner handed to GAM (hb_bidder targeting)
	hbPb: string | null; // Prebid price bucket (hb_pb)
	onetag: boolean; // OneTag is the hb_bidder for this slot
	rendered: boolean;
	isEmpty: boolean | null;
	renderedSize: string | null;
	advertiserId: number | null;
	lineItemId: number | null;
	creativeId: number | null;
	campaignId: number | null;
	alive: boolean;
}

export interface GptInfo {
	version: string;
	slotCount: number;
	slots: GptSlot[];
}

export interface OverviewInfo {
	domain: string;
	origin: string;
	adsTxt: string;
	https: boolean;
	iframes: number;
	consent: { tcf: boolean; usp: boolean; gpp: boolean };
	dcl: number | null;
	load: number | null;
}

export interface IntegrationInfo {
	host: string;
	href: string;
	loadId: number; // performance.timeOrigin — changes per document
	hardReload: boolean; // this document was reached via a hard refresh
	overview: OverviewInfo;
	local: boolean;
	prebid: PrebidInfo | null;
	gpt: GptInfo | null;
}
