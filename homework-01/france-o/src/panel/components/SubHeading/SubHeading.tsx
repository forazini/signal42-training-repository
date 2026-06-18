import type { ComponentChildren } from 'preact';
import Icon from '../Icon/Icon.js';
import s from './SubHeading.module.css';

export default function SubHeading({
	icon,
	children,
}: {
	icon?: string;
	children: ComponentChildren;
}) {
	return (
		<div class={s.subhead}>
			{icon && <Icon svg={icon} />}
			{children}
		</div>
	);
}
