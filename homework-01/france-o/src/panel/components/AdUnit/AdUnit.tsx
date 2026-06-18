import { useState } from 'preact/hooks';
import { revealAdUnit } from '../../eval.js';
import u from '../../styles/unit.module.css';
import type { PrebidAdUnit } from '../../types.js';
import { ONETAG_RE, isOnetagBidder } from '../../util.js';
import BidRow from '../BidRow/BidRow.js';

export default function AdUnit({ unit, frozen }: { unit: PrebidAdUnit; frozen: boolean }) {
	const onetagWon = unit.bids.some((b) => isOnetagBidder(b.bidder) && b.status === 'won');
	const onetagBid = unit.bids.some((b) => isOnetagBidder(b.bidder));
	const winner = unit.bids.find((b) => b.status === 'won') || null;
	const [open, setOpen] = useState(onetagWon && !frozen);
	const cls = [u.unit, frozen && u.frozen, onetagWon ? 'otWon' : onetagBid ? 'otLost' : '']
		.filter(Boolean)
		.join(' ');
	return (
		<div class={cls}>
			<div
				class={ONETAG_RE.test(unit.code) ? `${u.uhead} otRow` : u.uhead}
				onClick={() => setOpen(!open)}
			>
				<span class={u.tw}>{open ? '▾' : '▸'}</span>
				<span class={u.code}>{unit.code}</span>
				{unit.floor != null && <span class={u.floor}>floor {unit.floor}</span>}
				{winner && (
					<span class={u.winner}>
						{`win ${winner.bidder}${winner.cpm != null ? ` ${winner.cpm.toFixed(2)}${winner.currency ? ` ${winner.currency}` : ''}` : ''}`}
					</span>
				)}
				{winner && unit.alive && !frozen && (
					<button
						class={u.go}
						title="Reveal this ad unit’s element in the Elements panel"
						onClick={(e) => {
							e.stopPropagation();
							revealAdUnit(unit.code);
						}}
					>
						↗
					</button>
				)}
			</div>
			{open && (
				<div class={u.ubody}>
					{unit.bids.map((b, i) => (
						<BidRow key={i} bid={b} />
					))}
				</div>
			)}
		</div>
	);
}
