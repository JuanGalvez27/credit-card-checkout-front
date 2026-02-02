import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../test-utils';
import ProductPage from './ProductPage';
import api from '../services/api';
import * as router from 'react-router-dom';

// Mock API
vi.mock('../services/api', () => ({
    default: {
        get: vi.fn(),
    }
}));

// Mock useNavigate
const navigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual<typeof router>('react-router-dom');
    return {
        ...actual,
        useNavigate: () => navigate,
    };
});

describe('ProductPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render products', async () => {
        const mockProducts = [
            { id: '1', name: 'Product A', price: 100, currency: 'USD', stock: 10, description: 'Desc A' },
            { id: '2', name: 'Product B', price: 200, currency: 'USD', stock: 0, description: 'Desc B' }
        ];

        (api.get as any).mockResolvedValue({ data: mockProducts });

        renderWithProviders(<ProductPage />);

        // Should show loading status initially? Or mocked api is fast.
        // Slice logic sets status loading.
        // Wait for items.
        await waitFor(() => {
            expect(screen.getByText('Product A')).toBeInTheDocument();
            expect(screen.getByText('Product B')).toBeInTheDocument();
        });

        // Check stock
        expect(await screen.findByText('10 units')).toBeInTheDocument();
        expect(screen.getByText('0 units')).toBeInTheDocument();
    });

    it('should select product and navigate to checkout', async () => {
        const mockProducts = [
            { id: '1', name: 'Product A', price: 100, currency: 'USD', stock: 10, description: 'Desc A' }
        ];
        (api.get as any).mockResolvedValue({ data: mockProducts });

        const { store } = renderWithProviders(<ProductPage />);

        await waitFor(() => expect(screen.getByText('Product A')).toBeInTheDocument());

        // Select product (it's auto-selected in slice usually if list > 0, but handle click)
        const payButton = screen.getByText('Pay with Credit Card');
        payButton.click(); // or fireEvent.click

        // Check store state?
        // Check navigation
        expect(navigate).toHaveBeenCalledWith('/checkout');
    });
});
