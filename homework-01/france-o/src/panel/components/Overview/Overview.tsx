import type { RefreshTracker } from '../../refresh.js';
import type { IntegrationInfo } from '../../types.js';
import AdsTxtCard from '../AdsTxtCard/AdsTxtCard.js';
import AutoRefreshCard from '../AutoRefreshCard/AutoRefreshCard.js';
import Card from '../Card/Card.js';
import Consent from '../Consent/Consent.js';
import Pill from '../Pill/Pill.js';
import s from './Overview.module.css';

export default function Overview({
	info,
	refresh,
}: {
	info: IntegrationInfo;
	refresh: RefreshTracker;
}) {
	const o = info.overview;
	return (
		<section class={s.overview}>
			<div class={s.sectionLabel}>Overview</div>
			<div class={s.cards}>
				<Card label="domain" wide>
					<div class={s.domainRow}>
						<span class={s.domainName}>{o.domain}</span>
						<Pill kind={o.https ? 'ok' : 'warn'}>{o.https ? 'https' : 'http'}</Pill>
					</div>
				</Card>
				<Card label="consent">
					<Consent c={o.consent} />
				</Card>
				<Card label="iframes">{String(o.iframes)}</Card>
				{(o.dcl != null || o.load != null) && (
					<Card label="DOMContentLoaded" sub={o.load != null ? `load ${o.load} ms` : undefined}>
						{o.dcl != null ? `${o.dcl} ms` : '—'}
					</Card>
				)}
				{refresh.refreshCount > 0 && <AutoRefreshCard info={info} refresh={refresh} />}
				<AdsTxtCard domain={o.domain} adsTxt={o.adsTxt} />
			</div>
		</section>
	);
}
