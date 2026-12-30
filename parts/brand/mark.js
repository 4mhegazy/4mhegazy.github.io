// The MH mark. The browser tab icon in index.html is the same shape.
import {ensureStyle} from '../../core/dom.js';
ensureStyle(new URL('mark.css', import.meta.url).href);

export const MARK = '<svg class="mh" viewBox="0 0 120 120" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M60 0A60 60 0 1 1 60 120A60 60 0 1 1 60 0ZM24.8 34.4H38.4L47.6 54.4L56.8 34.4H70.4V54.4H84V34.4H95.2V85.6H84V65.6H70.4V85.6H59.2V52L51.2 69.6H44L36 52V85.6H24.8Z"/></svg>';
