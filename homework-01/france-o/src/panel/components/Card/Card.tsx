import type { ComponentChildren } from 'preact';
import s from './Card.module.css';

export default function Card({
	label,
	children,
	sub,
	wide,
	labelExtra,
}: {
	label: string;
	children: ComponentChildren;
	sub?: string;
	wide?: boolean;
	labelExtra?: ComponentChildren;
}) {
	return (
		<div class={wide ? `${s.card} ${s.wide}` : s.card}>
			<div class={s.cardLabel}>
				{label}
				{labelExtra}
			</div>
			<div class={s.cardValue}>{children}</div>
			{sub && <div class={s.cardSub}>{sub}</div>}
		</div>
	);
}
