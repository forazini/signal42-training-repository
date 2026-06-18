import { Fragment } from 'preact';
import type { RefreshTracker } from '../../refresh.js';
import type { PrebidInfo } from '../../types.js';
import { PREBID_ICON } from '../../util.js';
import AdUnit from '../AdUnit/AdUnit.js';
import AuctionCard from '../AuctionCard/AuctionCard.js';
import Chip from '../Chip/Chip.js';
import Note from '../Note/Note.js';
import RefreshSep from '../RefreshSep/RefreshSep.js';
import SubHeading from '../SubHeading/SubHeading.js';
import SubLabel from '../SubLabel/SubLabel.js';
import s from './PrebidSection.module.css';

export default function PrebidSection({
	p,
	dual,
	refresh,
}: {
	p: PrebidInfo;
	dual: boolean;
	refresh: RefreshTracker;
}) {
	return (
		<Fragment>
			{dual && <SubHeading icon={PREBID_ICON}>Prebid</SubHeading>}
			<SubLabel>Auctions</SubLabel>
			<div class={s.chips}>
				<Chip>auctions {p.auctionCount}</Chip>
				<Chip>wins {p.winningCount}</Chip>
				{p.timeoutCount > 0 && <Chip>timeouts {p.timeoutCount}</Chip>}
				{p.rejectedCount > 0 && <Chip>rejected {p.rejectedCount}</Chip>}
				<Chip>floors {p.floorsModule ? 'on' : 'off'}</Chip>
				{p.currency && <Chip>{p.currency}</Chip>}
				{p.bidderTimeout != null && <Chip>{p.bidderTimeout}ms</Chip>}
			</div>
			{refresh.auctionHistory.map((auctions, seg) => (
				<Fragment key={`h${seg}`}>
					{auctions.map((a) => (
						<AuctionCard key={a.id} auction={a} frozen={true} />
					))}
					<RefreshSep />
				</Fragment>
			))}
			{p.auctions.length === 0 && <Note>no auction yet</Note>}
			{p.auctions.map((a) => (
				<AuctionCard key={a.id} auction={a} frozen={false} />
			))}
			<SubLabel>AdUnits</SubLabel>
			{p.adUnits.map((u) => (
				<AdUnit key={u.code} unit={u} frozen={false} />
			))}
		</Fragment>
	);
}
