import { Fragment } from 'preact';
import type { IntegrationInfo } from '../../types.js';
import { GPT_ICON, PREBID_ICON } from '../../util.js';
import Icon from '../Icon/Icon.js';

export default function MethodSummary({ info }: { info: IntegrationInfo }) {
	if (info.local) return <span>Local dev</span>;
	if (info.prebid && info.gpt)
		return (
			<Fragment>
				<Icon svg={GPT_ICON} />
				<Icon svg={PREBID_ICON} />
				GPT + Prebid
			</Fragment>
		);
	if (info.prebid)
		return (
			<Fragment>
				<Icon svg={PREBID_ICON} />
				Prebid.js v{info.prebid.version}
			</Fragment>
		);
	if (info.gpt)
		return (
			<Fragment>
				<Icon svg={GPT_ICON} />
				GPT v{info.gpt.version}
			</Fragment>
		);
	return <span>None detected</span>;
}
