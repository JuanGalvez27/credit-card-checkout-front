import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

export interface CreditCardInfo {
    number: string;
    cvc: string;
    expMonth: string;
    expYear: string;
    cardHolder: string;
}

export interface DeliveryInfo {
    address: string;
    city: string;
    customerName: string;
    customerEmail: string;
    phone: string;
}

interface TransactionState {
    cardInfo: CreditCardInfo;
    deliveryInfo: DeliveryInfo;
    installments: number;
    status: 'idle' | 'processing' | 'succeeded' | 'failed';
    error: string | null;
    transactionId: string | null;
    transactionStatus: 'PENDING' | 'SUCCESS' | 'FAILED' | null;
}

const loadState = (): TransactionState => {
    try {
        const serializedState = localStorage.getItem('checkoutState');
        if (serializedState === null) {
            return {
                cardInfo: { number: '', cvc: '', expMonth: '', expYear: '', cardHolder: '' },
                deliveryInfo: { address: '', city: '', customerName: '', customerEmail: '', phone: '' },
                installments: 1,
                status: 'idle',
                error: null,
                transactionId: null,
                transactionStatus: null,
            };
        }
        return JSON.parse(serializedState);
    } catch (err) {
        return {
            cardInfo: { number: '', cvc: '', expMonth: '', expYear: '', cardHolder: '' },
            deliveryInfo: { address: '', city: '', customerName: '', customerEmail: '', phone: '' },
            installments: 1,
            status: 'idle',
            error: null,
            transactionId: null,
            transactionStatus: null,
        };
    }
};

const initialState: TransactionState = loadState();

interface ProcessPaymentPayload {
    productId: string;
    amount: number;
    deliveryFee: number;
    baseFee: number;
    cardInfo: CreditCardInfo;
    deliveryInfo: DeliveryInfo;
    installments: number;
}

export const processPayment = createAsyncThunk(
    'transaction/processPayment',
    async (payload: ProcessPaymentPayload, { rejectWithValue }) => {
        try {
            const { cardInfo, deliveryInfo, ...rest } = payload;
            const requestBody = {
                ...rest,
                customerId: 'guest_user', // In a real app, this would come from auth
                cardNumber: cardInfo.number.replace(/\s+/g, ''),
                cardCvc: cardInfo.cvc,
                cardExpMonth: cardInfo.expMonth,
                cardExpYear: cardInfo.expYear,
                cardHolder: cardInfo.cardHolder,
                customerEmail: deliveryInfo.customerEmail,
                // Assuming backend handles delivery info storage if needed, or we pass it
                // The DTO didn't explicitly show delivery address mapping but let's assume valid DTO
            };

            const response = await api.post('/transactions', requestBody);
            return response.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.error || 'Payment failed');
        }
    }
);

const transactionSlice = createSlice({
    name: 'transaction',
    initialState,
    reducers: {
        updateCardInfo(state, action: PayloadAction<Partial<CreditCardInfo>>) {
            state.cardInfo = { ...state.cardInfo, ...action.payload };
        },
        updateDeliveryInfo(state, action: PayloadAction<Partial<DeliveryInfo>>) {
            state.deliveryInfo = { ...state.deliveryInfo, ...action.payload };
        },
        setInstallments(state, action: PayloadAction<number>) {
            state.installments = action.payload;
        },
        resetTransaction(state) {
            state.status = 'idle';
            state.error = null;
            state.transactionId = null;
            state.transactionStatus = null;
            state.cardInfo = { number: '', cvc: '', expMonth: '', expYear: '', cardHolder: '' };
            state.deliveryInfo = { address: '', city: '', customerName: '', customerEmail: '', phone: '' };
            localStorage.removeItem('checkoutState');
            localStorage.removeItem('selectedProduct');
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(processPayment.pending, (state) => {
                state.status = 'processing';
                state.error = null;
            })
            .addCase(processPayment.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.transactionId = action.payload.id;
                state.transactionStatus = action.payload.status;
            })
            .addCase(processPayment.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload as string;
            });
    },
});

export const { updateCardInfo, updateDeliveryInfo, setInstallments, resetTransaction } = transactionSlice.actions;
export default transactionSlice.reducer;
