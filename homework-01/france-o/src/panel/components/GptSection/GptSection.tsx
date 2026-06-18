import { Fragment } from 'preact';
import type { RefreshTracker } from '../../refresh.js';
import type { GptInfo, GptSlot } from '../../types.js';
import { GPT_ICON } from '../../util.js';
import Chip from '../Chip/Chip.js';
import GptSlotView from '../GptSlotView/GptSlotView.js';
import RefreshSep from '../RefreshSep/RefreshSep.js';
import SubHeading from '../SubHeading/SubHeading.js';
import SubLabel from '../SubLabel/SubLabel.js';
import s from './GptSection.module.css';

export default function GptSection({
	g,
	dual,
	refresh,
}: {
	g: GptInfo;
	dual: boolean;
	refresh: RefreshTracker;
}) {
	const renderedCount = g.slots.filter((slot) => slot.rendered).length;
	const onetagCount = g.slots.filter((slot) => slot.onetag).length;
	const slotKey = (slot: GptSlot, i: number) => `${slot.elementId || slot.adUnitPath}:${i}`;
	return (
		<Fragment>
			{dual && <SubHeading icon={GPT_ICON}>GPT</SubHeading>}
			<SubLabel>Renders</SubLabel>
			<div class={s.chips}>
				<Chip>slots {g.slotCount}</Chip>
				<Chip>rendered {renderedCount}</Chip>
				{onetagCount > 0 && <Chip>onetag {onetagCount}</Chip>}
				<Chip>v{g.version}</Chip>
			</div>
			{refresh.gptHistory.map((slots, seg) => (
				<Fragment key={`gh${seg}`}>
					{slots.map((slot, i) => (
						<GptSlotView key={slotKey(slot, i)} slot={slot} frozen={true} />
					))}
					<RefreshSep />
				</Fragment>
			))}
			<SubLabel>Slots</SubLabel>
			{g.slots.map((slot, i) => (
				<GptSlotView key={slotKey(slot, i)} slot={slot} frozen={false} />
			))}
		</Fragment>
	);
}
