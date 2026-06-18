// Thin wrappers around chrome.devtools.inspectedWindow.eval that run the
// self-contained page functions and the inspect helpers in the inspected page.

import { collectIntegration, findAndInspect, inspectById } from './page.js';
import type { IntegrationInfo } from './types.js';

export const tabId = chrome.devtools.inspectedWindow.tabId;

export function collectNow(): Promise<IntegrationInfo | null> {
	const expression = `(${collectIntegration.toString()})()`;
	return new Promise((resolve) => {
		chrome.devtools.inspectedWindow.eval(expression, (result: unknown) => {
			resolve(result ? (result as IntegrationInfo) : null);
		});
	});
}

// Reveal the ad's iframe in the Elements panel. `frameUrl` selects the frame
// hosting the element (null = top frame); retry against the top frame if the
// targeted frame no longer matches.
export function revealInElements(adUrl: string, frameUrl: string | null): void {
	const expression = `(${findAndInspect.toString()})(${JSON.stringify(adUrl)})`;
	const options = frameUrl ? { frameURL: frameUrl } : {};
	chrome.devtools.inspectedWindow.eval(expression, options, (found) => {
		if (!found && frameUrl) chrome.devtools.inspectedWindow.eval(expression);
	});
}

export function revealAdUnit(id: string): void {
	chrome.devtools.inspectedWindow.eval(`(${inspectById.toString()})(${JSON.stringify(id)})`);
}
