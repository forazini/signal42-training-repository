import { useState } from 'preact/hooks';
import { ensureAdsTxt, ensureSellers, getAdsTxt } from '../../adstxt.js';
import Note from '../Note/Note.js';
import SellerEntry from '../SellerEntry/SellerEntry.js';
import s from './AdsTxtCard.module.css';

export default function AdsTxtCard({ domain, adsTxt }: { domain: string; adsTxt: string }) {
	const [open, setOpen] = useState(false);
	const ads = open ? ensureAdsTxt(domain, adsTxt) : getAdsTxt(domain);
	const sj = open && ads?.status === 'done' && ads.entries.length ? ensureSellers() : null;
	const count = ads?.status === 'done' ? ` (${ads.entries.length})` : '';
	return (
		<div class={s.card}>
			<div class={s.cardToggle} onClick={() => setOpen(!open)}>
				<span class={s.tw}>{open ? '▾' : '▸'}</span>
				<span class={s.cardToggleLabel}>OneTag in ads.txt{count}</span>
				<a
					class={s.adsLink}
					href={adsTxt}
					target="_blank"
					rel="noreferrer"
					onClick={(e) => e.stopPropagation()}
				>
					ads.txt ↗
				</a>
			</div>
			{open && (
				<div class={s.cardBody}>
					{(!ads || ads.status === 'loading') && <Note>checking…</Note>}
					{ads?.status === 'error' && <Note>ads.txt unavailable</Note>}
					{ads?.status === 'done' && ads.entries.length === 0 && <Note>no OneTag entry</Note>}
					{ads?.status === 'done' &&
						ads.entries.map((e, i) => <SellerEntry key={i} entry={e} sj={sj} />)}
				</div>
			)}
		</div>
	);
}
