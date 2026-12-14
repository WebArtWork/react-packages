import { render } from '@testing-library/react';
import { useState } from 'react';
import { act } from 'react';
import { createEmitter, useEmitter } from './emitter.js';

describe('createEmitter', () => {
	it('delivers every emit to every handler, synchronously', () => {
		const emitter = createEmitter();
		const received: number[] = [];

		emitter.on<number>('count', value => received.push(value));
		emitter.on<number>('count', value => received.push(value * 10));
		emitter.emit('count', 1);
		emitter.emit('count', 2);

		expect(received).toEqual([1, 10, 2, 20]);
	});

	it('removes a handler with the returned function and a channel with off', () => {
		const emitter = createEmitter();
		const handler = vi.fn();
		const stop = emitter.on('saved', handler);

		stop();
		emitter.emit('saved');
		expect(handler).not.toHaveBeenCalled();
		expect(emitter.has('saved')).toBe(false);

		emitter.on('saved', handler);
		emitter.off('saved');
		emitter.emit('saved');
		expect(handler).not.toHaveBeenCalled();
	});
});

describe('useEmitter', () => {
	it('listens while mounted and calls the latest handler', () => {
		const emitter = createEmitter();

		function Counter() {
			const [count, setCount] = useState(0);

			useEmitter<number>('add', value => setCount(count + value), emitter);

			return <output>{count}</output>;
		}

		const { container, unmount } = render(<Counter />);

		act(() => emitter.emit('add', 2));
		act(() => emitter.emit('add', 3));
		expect(container.textContent).toBe('5');

		unmount();
		expect(emitter.has('add')).toBe(false);
	});
});
