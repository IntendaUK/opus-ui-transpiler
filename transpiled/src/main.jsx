import Startup from './dashboard/appDashboard';
import { createRoot } from 'react-dom/client';
//Opus Component Libraries
import '@intenda/opus-ui-components';
import '@intenda/opus-ui-drag-move';
import '@intenda/opus-ui-grid';

//Opus
import Opus, { registerComponentTypes } from '@intenda/opus-ui';

//Plugins
import '@intenda/vite-plugin-opus-hot-reload/src/hotReload';

//Pure Opus UI Application

const root = createRoot(document.getElementById('root'));
root.render(<Opus startupComponent={<Startup />} />);
