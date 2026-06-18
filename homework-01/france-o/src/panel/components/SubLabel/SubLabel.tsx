import type { ComponentChildren } from 'preact';
import s from './SubLabel.module.css';

export default function SubLabel({ children }: { children: ComponentChildren }) {
	return <div class={s.sectionSublabel}>{children}</div>;
}
