import type { ComponentChildren } from 'preact';
import s from './Pill.module.css';

export default function Pill({
	kind,
	children,
}: {
	kind?: 'ok' | 'warn';
	children: ComponentChildren;
}) {
	const cls = kind === 'ok' ? `${s.pill} ${s.ok}` : kind === 'warn' ? `${s.pill} ${s.warn}` : s.pill;
	return <span class={cls}>{children}</span>;
}
