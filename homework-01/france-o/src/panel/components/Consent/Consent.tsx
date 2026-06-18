import Pill from '../Pill/Pill.js';
import s from './Consent.module.css';

export default function Consent({ c }: { c: { tcf: boolean; usp: boolean; gpp: boolean } }) {
	const apis = [c.tcf && 'TCF v2', c.usp && 'US Privacy', c.gpp && 'GPP'].filter(
		Boolean
	) as string[];
	return (
		<div class={s.pills}>{apis.length ? apis.map((a) => <Pill key={a}>{a}</Pill>) : 'none'}</div>
	);
}
