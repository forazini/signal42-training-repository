import type { RefreshTracker } from '../../refresh.js';
import type { IntegrationInfo } from '../../types.js';
import { HARD_REFRESH_HELP, formatDuration } from '../../util.js';
import Card from '../Card/Card.js';
import s from './AutoRefreshCard.module.css';

export default function AutoRefreshCard({
	info,
	refresh,
}: {
	info: IntegrationInfo;
	refresh: RefreshTracker;
}) {
	const avg = refresh.avgIntervalMs();
	const ageS = Math.max(0, Math.round((Date.now() - info.loadId) / 1000));
	const parts = [`${refresh.refreshCount}×`];
	if (avg != null) parts.push(`every ~${formatDuration(avg)}`);
	parts.push(`last ${ageS}s ago`);
	return (
		<Card
			label="auto-refresh"
			labelExtra={
				<span class={s.help} title={HARD_REFRESH_HELP}>
					?
				</span>
			}
		>
			{parts.join(' · ')}
		</Card>
	);
}
