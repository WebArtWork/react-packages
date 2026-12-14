import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
	cleanup();
	localStorage.clear();
	document.documentElement.removeAttribute('data-mode');
	document.documentElement.className = '';
});
