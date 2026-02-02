import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { fetchProducts } from '../store/slices/productSlice';

const StatusPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { transactionStatus, transactionId, error } = useAppSelector((state) => state.transaction);

    // Refresh products on mount to show updated stock if success
    useEffect(() => {
        if (transactionStatus === 'SUCCESS') {
            dispatch(fetchProducts());
        }
    }, [transactionStatus, dispatch]);

    const handleReturn = () => {
        navigate('/');
    };

    if (!transactionStatus && !error) {
        // Fallback if accessed directly
        return (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-4">
                <p>No transaction found.</p>
                <button onClick={handleReturn} className="text-blue-600 underline">Return to Store</button>
            </div>
        );
    }

    const isSuccess = transactionStatus === 'SUCCESS';
    const isPending = transactionStatus === 'PENDING';

    let icon, title, message, colorClass, statusColor;

    if (isSuccess) {
        icon = <CheckCircle size={80} className="mx-auto mb-4" />;
        title = "Payment Successful!";
        message = "Thank you for your purchase.";
        colorClass = "text-green-500";
        statusColor = "text-green-600";
    } else if (isPending) {
        icon = <Clock size={80} className="mx-auto mb-4" />;
        title = "Payment Pending";
        message = "Your payment is being processed.";
        colorClass = "text-yellow-500";
        statusColor = "text-yellow-600";
    } else {
        icon = <XCircle size={80} className="mx-auto mb-4" />;
        title = "Payment Failed";
        message = "Something went wrong.";
        colorClass = "text-red-500";
        statusColor = "text-red-600";
    }

    return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6 animate-in fade-in zoom-in duration-300">
            <div className={colorClass}>
                {icon}
                <h1 className="text-3xl font-bold">{title}</h1>
                <p className="text-gray-600 mt-2">{message}</p>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border w-full text-left space-y-2">
                <div className="flex flex-col sm:flex-row justify-between break-all">
                    <span className="text-gray-500 flex-shrink-0 mr-2">Transaction ID</span>
                    <span className="font-mono text-sm text-right">{transactionId || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-500">Status</span>
                    <span className={`font-bold ${statusColor}`}>
                        {transactionStatus || 'FAILED'}
                    </span>
                </div>
                {error && (
                    <div className="pt-2 border-t mt-2 text-red-500 text-xs">
                        {error}
                    </div>
                )}
            </div>

            <button
                onClick={handleReturn}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition"
            >
                Return to Shop
            </button>
        </div>
    );
};

export default StatusPage;
