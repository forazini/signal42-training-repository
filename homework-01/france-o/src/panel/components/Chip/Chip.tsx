import type { ComponentChildren } from 'preact';
import s from './Chip.module.css';

export default function Chip({ children }: { children: ComponentChildren }) {
	return <span class={s.chip}>{children}</span>;
}
