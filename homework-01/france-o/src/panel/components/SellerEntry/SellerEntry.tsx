import type { AdsTxtEntry, SellersData } from '../../adstxt.js';
import s from './SellerEntry.module.css';

export default function SellerEntry({
	entry,
	sj,
}: {
	entry: AdsTxtEntry;
	sj: SellersData | null;
}) {
	const seller = sj?.status === 'done' ? sj.map.get(entry.publisherId) : undefined;
	let name: string;
	if (sj?.status === 'loading') name = 'looking up…';
	else if (seller)
		name = seller.confidential
			? 'Confidential seller'
			: seller.name || seller.domain || 'Unnamed seller';
	else if (sj?.status === 'done') name = 'Not listed in sellers.json';
	else name = 'OneTag account';
	const bits: string[] = [];
	if (seller && !seller.confidential && seller.domain) bits.push(seller.domain);
	if (seller?.type) bits.push(seller.type.toLowerCase());
	bits.push(
		`id ${entry.publisherId.length > 16 ? `${entry.publisherId.slice(0, 14)}…` : entry.publisherId}`
	);
	if (sj?.status === 'error') bits.push('sellers.json unavailable');
	return (
		<div class={s.seller}>
			<div class={s.sellerHead}>
				<span class={entry.relationship === 'DIRECT' ? `${s.rel} ${s.direct}` : s.rel}>
					{entry.relationship || '—'}
				</span>
				<span class={s.sellerName}>{name}</span>
			</div>
			<div class={s.sellerMeta} title={entry.publisherId}>
				{bits.join(' · ')}
			</div>
		</div>
	);
}
