// Runs in the page's MAIN world at document_start — before GPT loads — so the
// slotRenderEnded listener is registered before the first render. Records GPT
// render results into window.__otGptLog (read back by the panel) and flags a
// hard refresh (window.__otHardReload) so the panel can treat it as a reset.

(() => {
	const w = window as any;
	w.__otGptLog = w.__otGptLog || {};

	// A hard refresh = Shift held while the page reloads (Shift+F5, Shift+click
	// the reload button, Ctrl/Cmd+Shift+R). A reload is otherwise indistinguishable
	// from a normal one, so track whether Shift is down and, if it still is when
	// the page unloads, flag it for the next load to read. The panel treats a hard
	// refresh as a clean slate; a normal reload as a captured refresh.
	let shiftDown = false;
	window.addEventListener('keydown', (e) => { if (e.key === 'Shift') shiftDown = true; }, {
		capture: true,
		passive: true,
	});
	window.addEventListener('keyup', (e) => { if (e.key === 'Shift') shiftDown = false; }, {
		capture: true,
		passive: true,
	});
	// Releasing Shift while the tab is in the background won't reach us; clear
	// when the tab regains focus. (Not on visibilitychange/blur — those also fire
	// during the reload itself, which would wipe the flag before pagehide.)
	window.addEventListener('focus', () => {
		shiftDown = false;
	});
	window.addEventListener('pagehide', () => {
		if (shiftDown) {
			try {
				sessionStorage.setItem('__otHardReload', String(Date.now()));
			} catch {
				/* ignore */
			}
		}
	});
	try {
		w.__otHardReload = Date.now() - (Number(sessionStorage.getItem('__otHardReload')) || 0) < 5000;
		if (w.__otHardReload) sessionStorage.removeItem('__otHardReload');
	} catch {
		w.__otHardReload = false;
	}

	w.googletag = w.googletag || { cmd: [] };
	w.googletag.cmd.push(() => {
		try {
			w.googletag.pubads().addEventListener('slotRenderEnded', (e: any) => {
				const id = e.slot.getSlotElementId();
				w.__otGptLog[id] = {
					isEmpty: !!e.isEmpty,
					size: e.size ? (Array.isArray(e.size) ? e.size.join('x') : String(e.size)) : null,
					advertiserId: e.advertiserId != null ? e.advertiserId : null,
					lineItemId: e.lineItemId != null ? e.lineItemId : null,
					creativeId: e.creativeId != null ? e.creativeId : null,
					campaignId: e.campaignId != null ? e.campaignId : null,
				};
			});
		} catch {
			/* ignore */
		}
	});
})();
