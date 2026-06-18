import { render } from 'preact';
import './panel/styles/global.css';
import App from './panel/components/App/App.js';

const root = document.getElementById('root');
if (root) render(<App />, root);
