import { useState } from 'preact/hooks';
import type { RefreshTracker } from '../../refresh.js';
import sec from '../../styles/section.module.css';
import type { IntegrationInfo } from '../../types.js';
import { isOnetagBidder } from '../../util.js';
import GptSection from '../GptSection/GptSection.js';
import MethodSummary from '../MethodSummary/MethodSummary.js';
import PrebidSection from '../PrebidSection/PrebidSection.js';
import s from './Integration.module.css';

export default function Integration({
	info,
	refresh,
}: {
	info: IntegrationInfo;
	refresh: RefreshTracker;
}) {
	const [open, setOpen] = useState(false);
	const [hl, setHl] = useState(true);
	const onetagPresent =
		!!info.prebid?.adUnits.some((u) => u.bids.some((b) => isOnetagBidder(b.bidder))) ||
		!!info.gpt?.slots.some((slot) => slot.onetag);
	return (
		<section class={hl ? `${s.integration} otHl` : s.integration}>
			<div class={sec.ihead} onClick={() => setOpen(!open)}>
				<span class={sec.tw}>{open ? '▾' : '▸'}</span>
				<span class={sec.ilabel}>Integration method</span>
				<span class={sec.isum}>
					{onetagPresent && (
						<span
							class={hl ? s.otToggle : `${s.otToggle} ${s.off}`}
							title="OneTag detected — click to toggle row highlighting"
							onClick={(e) => {
								e.stopPropagation();
								setHl(!hl);
							}}
						/>
					)}
					{refresh.refreshCount > 0 && (
						<span class={s.refreshCount} title={`${refresh.refreshCount} page refresh(es)`}>
							↻{refresh.refreshCount}
						</span>
					)}
					<MethodSummary info={info} />
				</span>
			</div>
			{open && (
				<div class={sec.ibody}>
					{info.local && (
						<div class={s.note}>
							Local development environment (local.onetag.net) — no integration method.
						</div>
					)}
					{!info.local && !info.prebid && !info.gpt && (
						<div class={s.note}>No integration method detected in the main window.</div>
					)}
					{info.prebid && <PrebidSection p={info.prebid} dual={!!info.gpt} refresh={refresh} />}
					{info.gpt && <GptSection g={info.gpt} dual={!!info.prebid} refresh={refresh} />}
				</div>
			)}
		</section>
	);
}
