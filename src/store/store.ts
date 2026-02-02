import { configureStore } from '@reduxjs/toolkit';
import productReducer from './slices/productSlice';
import transactionReducer from './slices/transactionSlice';

export const store = configureStore({
    reducer: {
        products: productReducer,
        transaction: transactionReducer,
    },
});

// Subscribe to store changes to persist state
store.subscribe(() => {
    const state = store.getState();

    // Persist Transaction state
    if (state.transaction.status !== 'succeeded') {
        // Don't persist sensitive card data indefinitely or after success? 
        // Requirement says "App should recover the progress... in case of refresh".
        // We will persist it. In real app, avoid persisting raw CC numbers.
        localStorage.setItem('checkoutState', JSON.stringify(state.transaction));
    }

    // Persist Selected Product
    if (state.products.selectedProduct) {
        localStorage.setItem('selectedProduct', JSON.stringify(state.products.selectedProduct));
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
