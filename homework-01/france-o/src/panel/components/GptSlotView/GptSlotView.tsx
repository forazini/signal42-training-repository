import { useState } from 'preact/hooks';
import { revealAdUnit } from '../../eval.js';
import u from '../../styles/unit.module.css';
import type { GptSlot } from '../../types.js';
import Kv from '../Kv/Kv.js';

export default function GptSlotView({ slot, frozen }: { slot: GptSlot; frozen: boolean }) {
	const onetagWon = slot.onetag && slot.rendered;
	const onetagLost = slot.onetag && !slot.rendered;
	const [open, setOpen] = useState(onetagWon && !frozen);
	const cls = [u.unit, frozen && u.frozen, onetagWon ? 'otWon' : onetagLost ? 'otLost' : '']
		.filter(Boolean)
		.join(' ');
	return (
		<div class={cls}>
			<div class={u.uhead} onClick={() => setOpen(!open)}>
				<span class={u.tw}>{open ? '▾' : '▸'}</span>
				<span class={u.code}>{slot.elementId || slot.adUnitPath}</span>
				<span class={u.slotState}>
					<span style={{ color: slot.rendered ? '#2ea043' : slot.isEmpty ? '#ed1c24' : '' }}>
						{slot.rendered ? 'rendered' : slot.isEmpty ? 'empty' : 'pending'}
					</span>
					{slot.hbBidder && <span class={u.hb}>{` · hb_bidder ${slot.hbBidder}`}</span>}
				</span>
				{slot.alive && slot.elementId && !frozen && (
					<button
						class={u.go}
						title="Reveal and scroll to this slot’s element in the Elements panel"
						onClick={(e) => {
							e.stopPropagation();
							revealAdUnit(slot.elementId as string);
						}}
					>
						↗
					</button>
				)}
			</div>
			{open && (
				<div class={u.ubody}>
					<Kv k="ad unit path" v={slot.adUnitPath} />
					{slot.elementId && (
						<Kv k="element" v={`#${slot.elementId}${slot.alive ? '' : ' (removed)'}`} />
					)}
					{slot.sizes && <Kv k="sizes" v={slot.sizes} />}
					{slot.hbBidder && (
						<Kv
							k="hb_bidder"
							v={slot.hbPb ? `${slot.hbBidder} (hb_pb ${slot.hbPb})` : slot.hbBidder}
							onetag={slot.onetag}
						/>
					)}
					<Kv
						k="render"
						v={
							slot.rendered
								? `rendered ${slot.renderedSize || ''}`.trim()
								: slot.isEmpty
									? 'empty'
									: 'pending'
						}
					/>
					{slot.lineItemId != null && <Kv k="line item" v={String(slot.lineItemId)} />}
					{slot.creativeId != null && <Kv k="creative" v={String(slot.creativeId)} />}
					{slot.advertiserId != null && <Kv k="advertiser" v={String(slot.advertiserId)} />}
				</div>
			)}
		</div>
	);
}
