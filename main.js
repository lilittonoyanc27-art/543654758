import './index.css';
import { mountGame } from './game.js';

const root = document.getElementById('root');
if (root) {
  mountGame(root);
}
