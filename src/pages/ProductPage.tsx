import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks'; // Need to create hooks
import { fetchProducts, setSelectedProduct } from '../store/slices/productSlice';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Package } from 'lucide-react';
import { resetTransaction } from '../store/slices/transactionSlice';

const ProductPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { items, status, error } = useAppSelector((state) => state.products);

    useEffect(() => {
        if (status === 'idle') {
            dispatch(fetchProducts());
        }
    }, [status, dispatch]);

    const handleBuy = (product: any) => {
        dispatch(setSelectedProduct(product));
        dispatch(resetTransaction()); // Start fresh
        navigate('/checkout');
    };

    if (status === 'loading') {
        return <div className="flex justify-center p-8">Loading products...</div>;
    }

    if (status === 'failed') {
        return <div className="text-red-500 text-center p-4">Error: {error}</div>;
    }

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800">Featured Products</h2>
            <div className="grid gap-4">
                {items.map((product) => (
                    <div key={product.id} className="border rounded-xl p-4 shadow-sm hover:shadow-md transition bg-white">
                        <div className="h-40 bg-gray-200 rounded-lg mb-4 flex items-center justify-center text-gray-400">
                            No Image
                        </div>
                        <h3 className="font-semibold text-lg">{product.name}</h3>
                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">{product.description}</p>

                        <div className="flex items-center justify-between mt-4">
                            <span className="text-xl font-bold text-blue-600">
                                {new Intl.NumberFormat('es-CO', { style: 'currency', currency: product.currency }).format(product.price)}
                            </span>
                            <div className="flex items-center text-sm text-gray-500 gap-1">
                                <Package size={16} />
                                <span>{product.stock} units</span>
                            </div>
                        </div>

                        <button
                            onClick={() => handleBuy(product)}
                            className="w-full mt-4 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 active:bg-blue-700 transition"
                        >
                            <CreditCard size={18} />
                            Pay with Credit Card
                        </button>
                    </div>
                ))}

                {items.length === 0 && <p className="text-center text-gray-500">No products found.</p>}
            </div>
        </div>
    );
};

export default ProductPage;
