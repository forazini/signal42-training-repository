import { useState } from 'preact/hooks';
import type { AdRecordWire } from '../../../messages.js';
import sec from '../../styles/section.module.css';
import AdRow from '../AdRow/AdRow.js';
import s from './Ads.module.css';

export default function Ads({
	ads,
	onInspect,
}: {
	ads: AdRecordWire[];
	onInspect: (key: string) => void;
}) {
	const active = ads.filter((a) => !a.closed);
	const closed = ads.filter((a) => a.closed);
	const [override, setOverride] = useState<boolean | null>(null);
	const expanded = override ?? active.length > 0;
	return (
		<section class={s.ads}>
			<div class={`${sec.ihead} ${s.iheadPad}`} onClick={() => setOverride(!expanded)}>
				<span class={sec.tw}>{expanded ? '▾' : '▸'}</span>
				<span class={sec.ilabel}>OneTag ads</span>
				<span class={sec.isum}>
					<span class={s.count}>{active.length || ''}</span>
				</span>
			</div>
			{expanded && (
				<div class={sec.ibody}>
					<ul class={s.list}>
						{active.map((a) => (
							<AdRow key={a.key} ad={a} onInspect={onInspect} />
						))}
						{closed.length > 0 && <li class={s.section}>{`Closed (${closed.length})`}</li>}
						{closed.map((a) => (
							<AdRow key={a.key} ad={a} onInspect={onInspect} />
						))}
					</ul>
					{active.length === 0 && closed.length === 0 && (
						<div class={s.empty}>No OneTag ads detected on this page.</div>
					)}
				</div>
			)}
		</section>
	);
}
