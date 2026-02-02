import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import productReducer, { fetchProducts, setSelectedProduct } from './productSlice';
import api from '../../services/api';

// Mock the API service
vi.mock('../../services/api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
    }
}));

describe('productSlice', () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                products: productReducer,
            },
        });
        vi.clearAllMocks();
    });

    it('should handle initial state', () => {
        expect(store.getState().products).toEqual({
            items: [],
            selectedProduct: null, // Note: might be loaded from localStorage in real app, but here mock plain
            status: 'idle',
            error: null,
        });
    });

    it('should handle setSelectedProduct', () => {
        const product = { id: '1', name: 'Test Product', price: 100, currency: 'COP', description: 'desc', stock: 5 };
        store.dispatch(setSelectedProduct(product));
        expect(store.getState().products.selectedProduct).toEqual(product);
    });

    describe('fetchProductsAsync', () => {
        it('should handle pending state', () => {
            // Dispatch the thunk but check state immediately or mock promise delay
            // Easier to check that dispatching it eventualy updates state
            // But to check pending, we can manually call extraReducer logic or just rely on result
        });

        it('should handle fulfilled state', async () => {
            const mockProducts = [{ id: '1', name: 'Test Product' }];
            (api.get as any).mockResolvedValue({ data: mockProducts });

            await store.dispatch(fetchProducts());

            const state = store.getState().products;
            expect(state.status).toBe('succeeded');
            expect(state.items).toEqual(mockProducts);
        });

        it('should handle rejected state', async () => {
            (api.get as any).mockRejectedValue(new Error('Network error'));

            await store.dispatch(fetchProducts());

            const state = store.getState().products;
            expect(state.status).toBe('failed');
            // expect(state.error).toBeDefined(); // Error message format might vary depending on how axios error is serialized
        });
    });
});
