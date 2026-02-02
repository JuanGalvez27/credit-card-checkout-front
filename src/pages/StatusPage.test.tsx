import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../test-utils';
import StatusPage from './StatusPage';
import productReducer from '../store/slices/productSlice'; // Reducer for store config
import transactionReducer from '../store/slices/transactionSlice'; // Reducer

// Mock hooks
vi.mock('../store/hooks', async () => {
    const actual = await vi.importActual('../store/hooks');
    return {
        ...actual,
        // We use renderWithProviders which uses real store, so we might not need to mock hooks if we pass preloadedState
    };
});

describe('StatusPage', () => {
    it('should display success message', () => {
        const preloadedState = {
            transaction: {
                status: 'succeeded',
                transactionId: 'txn_123',
                transactionStatus: 'SUCCESS',
            }
        };

        renderWithProviders(<StatusPage />, { preloadedState });

        expect(screen.getByText('Payment Successful!')).toBeInTheDocument();
        expect(screen.getByText('txn_123')).toBeInTheDocument();
        expect(screen.getByText('SUCCESS')).toHaveClass('text-green-600');
    });

    it('should display pending message', () => {
        const preloadedState = {
            transaction: {
                status: 'succeeded', // redux action succeeded, but transaction status pending
                transactionId: 'txn_456',
                transactionStatus: 'PENDING',
            }
        };

        renderWithProviders(<StatusPage />, { preloadedState });

        expect(screen.getByText('Payment Pending')).toBeInTheDocument();
        expect(screen.getByText('txn_456')).toBeInTheDocument();
        expect(screen.getByText('PENDING')).toHaveClass('text-yellow-600'); // Check class
    });

    it('should display failure message', () => {
        const preloadedState = {
            transaction: {
                status: 'succeeded',
                transactionId: 'txn_789',
                transactionStatus: 'FAILED',
            }
        };

        renderWithProviders(<StatusPage />, { preloadedState });

        expect(screen.getByText('Payment Failed')).toBeInTheDocument();
        expect(screen.getByText('FAILED')).toHaveClass('text-red-600');
    });
});
