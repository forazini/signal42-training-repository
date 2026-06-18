import type { PrebidBid } from '../../types.js';
import { ONETAG_RE, isOnetagBidder } from '../../util.js';
import s from './BidRow.module.css';

const STATUS: Record<PrebidBid['status'], string> = {
	won: s.stWon,
	bid: s.stBid,
	'no-bid': s.stNoBid,
};

export default function BidRow({ bid }: { bid: PrebidBid }) {
	const hl =
		isOnetagBidder(bid.bidder) || (!!bid.statusMessage && ONETAG_RE.test(bid.statusMessage));
	return (
		<div class={hl ? `${s.bid} otRow` : s.bid}>
			<span class={s.bidder}>{bid.bidder}</span>
			<span class={s.cpm}>
				{bid.cpm != null ? `${bid.cpm.toFixed(2)}${bid.currency ? ` ${bid.currency}` : ''}` : '—'}
			</span>
			<span class={`${s.st} ${STATUS[bid.status]}`}>{bid.status}</span>
			{bid.status !== 'won' && bid.statusMessage && (
				<span class={s.reason}>{bid.statusMessage}</span>
			)}
		</div>
	);
}
