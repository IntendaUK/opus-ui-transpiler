//Opus Component Libraries
import '@intenda/opus-ui-components';
import '@intenda/opus-ui-drag-move';
import '@intenda/opus-ui-grid';

//Opus
import { loadApp } from '@intenda/opus-ui';

//Plugins
import '@intenda/vite-plugin-opus-hot-reload/src/hotReload';

//Pure Opus UI Application
(async() => {
	const res = await fetch('/app.json')
	const mdaPackage = await res.json();

	const env = import.meta.env.VITE_APP_MODE;

	loadApp({
		mdaPackage,
		config: {
			env
		}
	});
})();
