import type { ComponentChildren } from 'preact';
import s from './Note.module.css';

export default function Note({ children }: { children: ComponentChildren }) {
	return <div class={s.note}>{children}</div>;
}
