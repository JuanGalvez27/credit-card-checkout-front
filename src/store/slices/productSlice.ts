import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Product {
    id: string;
    name: string;
    price: number;
    currency: string;
    description: string;
    stock: number;
}

interface ProductState {
    items: Product[];
    selectedProduct: Product | null;
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
}

const loadSelectedProduct = (): Product | null => {
    try {
        const item = localStorage.getItem('selectedProduct');
        return item ? JSON.parse(item) : null;
    } catch {
        return null;
    }
};

const initialState: ProductState = {
    items: [],
    selectedProduct: loadSelectedProduct(),
    status: 'idle',
    error: null,
};

export const fetchProducts = createAsyncThunk('products/fetchProducts', async () => {
    const response = await api.get('/products');
    return response.data;
});

const productSlice = createSlice({
    name: 'products',
    initialState,
    reducers: {
        setSelectedProduct(state, action: PayloadAction<Product>) {
            state.selectedProduct = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
                // Auto-select first product if none selected (for simplicity given requirement to show "the" product)
                if (!state.selectedProduct && action.payload.length > 0) {
                    state.selectedProduct = action.payload[0];
                }
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message || 'Failed to fetch products';
            });
    },
});

export const { setSelectedProduct } = productSlice.actions;
export default productSlice.reducer;
