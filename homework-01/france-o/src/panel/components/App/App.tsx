import { Fragment } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { AdRecordWire, BackgroundToPanel, PanelMessage } from '../../../messages.js';
import { collectNow, revealInElements, tabId } from '../../eval.js';
import { createRefreshTracker } from '../../refresh.js';
import type { RefreshTracker } from '../../refresh.js';
import type { IntegrationInfo } from '../../types.js';
import Ads from '../Ads/Ads.js';
import Integration from '../Integration/Integration.js';
import Overview from '../Overview/Overview.js';

export default function App() {
	const [ads, setAds] = useState<AdRecordWire[]>([]);
	const [info, setInfo] = useState<IntegrationInfo | null>(null);
	const trackerRef = useRef<RefreshTracker | null>(null);
	if (!trackerRef.current) trackerRef.current = createRefreshTracker();
	const portRef = useRef<chrome.runtime.Port | null>(null);

	const send = (m: PanelMessage): void => {
		try {
			portRef.current?.postMessage(m);
		} catch {
			/* the onDisconnect handler reconnects */
		}
	};

	useEffect(() => {
		let disposed = false;
		const connect = (): void => {
			const port = chrome.runtime.connect({ name: 'panel' });
			portRef.current = port;
			port.onMessage.addListener((msg: BackgroundToPanel) => {
				if (msg.type === 'state') setAds(msg.ads);
				else if (msg.type === 'inspect-target') revealInElements(msg.adUrl, msg.frameUrl);
			});
			port.onDisconnect.addListener(() => {
				if (!disposed) connect();
			});
			send({ type: 'init', tabId });
		};
		connect();

		const tick = (): void => {
			send({ type: 'poll' });
			void collectNow().then((i) => {
				if (i) {
					trackerRef.current!.detect(i);
					setInfo(i);
				}
			});
		};
		tick();
		const id = setInterval(tick, 1000);
		return () => {
			disposed = true;
			clearInterval(id);
			try {
				portRef.current?.disconnect();
			} catch {
				/* ignore */
			}
		};
	}, []);

	const refresh = trackerRef.current;
	return (
		<Fragment>
			{info && <Overview info={info} refresh={refresh} />}
			{info && <Integration info={info} refresh={refresh} />}
			<Ads ads={ads} onInspect={(key) => send({ type: 'inspect', key })} />
		</Fragment>
	);
}
