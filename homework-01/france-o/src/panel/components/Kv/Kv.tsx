import s from './Kv.module.css';

export default function Kv({ k, v, onetag }: { k: string; v: string; onetag?: boolean }) {
	return (
		<div class={onetag ? `${s.kv} otRow` : s.kv}>
			<span class={s.k}>{k}</span>
			<span class={s.v}>{v}</span>
		</div>
	);
}
