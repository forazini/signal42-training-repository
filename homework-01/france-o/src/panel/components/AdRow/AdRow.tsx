import type { AdRecordWire } from '../../../messages.js';
import { REASON_LABELS, trimUrl } from '../../util.js';
import s from './AdRow.module.css';

export default function AdRow({
	ad,
	onInspect,
}: {
	ad: AdRecordWire;
	onInspect: (key: string) => void;
}) {
	const warn = ad.hiddenReasons.length > 0 && !ad.closed;
	return (
		<li
			class={`${s.row} ${ad.closed ? s.closed : s.ad}`}
			title={
				ad.closed
					? 'This ad was removed from the page'
					: 'Click to reveal this ad’s iframe in the Elements panel'
			}
			onClick={ad.closed ? undefined : () => onInspect(ad.key)}
		>
			<div class={s.url} title={ad.url}>
				{warn && (
					<span
						class={s.warnIcon}
						title={`This ad (or an ancestor) is hidden / zero-sized:\n• ${ad.hiddenReasons.join('\n• ')}`}
					>
						⚠
					</span>
				)}
				{trimUrl(ad.url)}
			</div>
			<div class={s.meta}>
				{ad.reasons.map((r) => (
					<span class={s.badge} key={r}>
						{REASON_LABELS[r] ?? r}
					</span>
				))}
				<span>frame #{ad.frameId}</span>
			</div>
		</li>
	);
}
