import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import transactionReducer, {
    updateCardInfo,
    updateDeliveryInfo,
    setInstallments,
    processPayment
} from './transactionSlice';
import api from '../../services/api';

vi.mock('../../services/api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
    }
}));

describe('transactionSlice', () => {
    let store: any;

    beforeEach(() => {
        store = configureStore({
            reducer: {
                transaction: transactionReducer,
            }
        });
        vi.clearAllMocks();
    });

    it('should handle updateCardInfo', () => {
        store.dispatch(updateCardInfo({ number: '1234' }));
        expect(store.getState().transaction.cardInfo.number).toBe('1234');
    });

    it('should handle updateDeliveryInfo', () => {
        store.dispatch(updateDeliveryInfo({ address: '123 St' }));
        expect(store.getState().transaction.deliveryInfo.address).toBe('123 St');
    });

    it('should handle setInstallments', () => {
        store.dispatch(setInstallments(3));
        expect(store.getState().transaction.installments).toBe(3);
    });

    describe('processPayment', () => {
        it('should handle success', async () => {
            const mockResponse = { id: 'txn_123', status: 'SUCCESS', amount_in_cents: 1000, reference: 'ref_123' };
            // Simulate 201 Created
            (api.post as any).mockResolvedValue({ data: mockResponse });

            await store.dispatch(processPayment({
                productId: 'p_1',
                amount: 1000,
                baseFee: 100,
                deliveryFee: 100,
                installments: 1,
                cardInfo: {
                    number: '1234',
                    cvc: '123',
                    expMonth: '12',
                    expYear: '30',
                    cardHolder: 'John',
                },
                deliveryInfo: {
                    address: '123 St',
                    city: 'City',
                    customerName: 'John',
                    customerEmail: 'e@mail.com',
                    phone: '555'
                }
            }));

            // Verify api.post was called
            expect(api.post).toHaveBeenCalled();

            const state = store.getState().transaction;
            if (state.status === 'failed') {
                console.error('Test ProcessPayment Failed:', state.error);
            }
            expect(state.status).toBe('succeeded');
            expect(state.transactionId).toBe('txn_123'); // or whatever field mapped
            // Wait, response maps to payload? processPayment.fulfilled payload is response.data
            // The slice sets state.transactionStatus from payload.status.
            // My mock returns { status: 'APPROVED' }.
            // The slice maps it? No, slice takes payload.status directly?
            // "state.transactionStatus = action.payload.status;"
            // Backend maps Wompi 'APPROVED' to 'SUCCESS'?
            // Wait, previous debug session: "Step 712: Check for SUCCESS instead of APPROVED".
            // Backend returns `Transaction` entity.
            // Entity has `status`: 'SUCCESS' | 'FAILED' | 'PENDING'.
            // So my mock should return `status: 'SUCCESS'`.
            // Because frontend slice uses the backend response.
        });
    });
});
