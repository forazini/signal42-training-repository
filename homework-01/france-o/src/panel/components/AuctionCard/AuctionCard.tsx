import { useState } from 'preact/hooks';
import type { PrebidAuction } from '../../types.js';
import { isOnetagBidder } from '../../util.js';
import AdUnit from '../AdUnit/AdUnit.js';
import s from './AuctionCard.module.css';

export default function AuctionCard({
	auction,
	frozen,
}: {
	auction: PrebidAuction;
	frozen: boolean;
}) {
	const wins = auction.adUnits.reduce(
		(n, u) => n + u.bids.filter((b) => b.status === 'won').length,
		0
	);
	const onetagWon = auction.adUnits.some((u) =>
		u.bids.some((b) => isOnetagBidder(b.bidder) && b.status === 'won')
	);
	const [open, setOpen] = useState(onetagWon && !frozen);
	const time = auction.time ? new Date(auction.time).toLocaleTimeString() : '';
	const units = auction.adUnits.length;
	return (
		<div class={frozen ? `${s.auction} ${s.frozen}` : s.auction}>
			<div
				class={onetagWon ? `${s.auctionHead} otRow` : s.auctionHead}
				onClick={() => setOpen(!open)}
			>
				<span class={s.tw}>{open ? '▾' : '▸'}</span>
				<span>
					{`auction${time ? ` · ${time}` : ''} · ${units} unit${units === 1 ? '' : 's'}${wins ? ` · ${wins} won` : ''}`}
				</span>
			</div>
			{open && (
				<div>
					{auction.adUnits.map((un) => (
						<AdUnit key={un.code} unit={un} frozen={frozen} />
					))}
				</div>
			)}
		</div>
	);
}
