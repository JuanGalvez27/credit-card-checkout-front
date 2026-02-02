import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useNavigate } from 'react-router-dom';
import { updateCardInfo, updateDeliveryInfo, processPayment, setInstallments } from '../store/slices/transactionSlice';
import { detectCardBrand, formatCardNumber, validateCard } from '../utils/cardUtils';
import { ChevronLeft, Lock, CreditCard } from 'lucide-react';

const CheckoutPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { selectedProduct } = useAppSelector((state) => state.products);
    const { cardInfo, deliveryInfo, status, error, installments } = useAppSelector((state) => state.transaction);

    // Local step state: 1 = Info, 2 = Summary
    const [step, setStep] = useState<1 | 2>(1);
    const [touched, setTouched] = useState(false);

    useEffect(() => {
        if (!selectedProduct) {
            navigate('/');
        }
    }, [selectedProduct, navigate]);

    useEffect(() => {
        if (status === 'succeeded') {
            navigate('/status');
        }
    }, [status, navigate]);

    // Fees constants
    const BASE_FEE = 3000;
    const DELIVERY_FEE = 10000;
    const TOTAL = (selectedProduct?.price || 0) + BASE_FEE + DELIVERY_FEE;

    const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === 'number') {
            dispatch(updateCardInfo({ [name]: formatCardNumber(value) }));
        } else {
            dispatch(updateCardInfo({ [name]: value }));
        }
    };

    const handleDeliveryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        dispatch(updateDeliveryInfo({ [name]: value }));
    };

    const isValid = () => {
        const isCardValid = validateCard(cardInfo.number) && cardInfo.cvc.length >= 3 && cardInfo.cardHolder.length > 3 && cardInfo.expMonth && cardInfo.expYear;
        const isDeliveryValid = deliveryInfo.address.length > 5 && deliveryInfo.city && deliveryInfo.customerName && deliveryInfo.customerEmail.includes('@') && deliveryInfo.phone;
        return isCardValid && isDeliveryValid;
    };

    const handleNext = () => {
        setTouched(true);
        if (isValid()) {
            setStep(2);
        }
    };

    const handlePay = () => {
        if (selectedProduct) {
            dispatch(processPayment({
                productId: selectedProduct.id,
                amount: TOTAL * 100, // Convert to cents
                // Checking backend `CreateTransactionDto`: amount, baseFee, deliveryFee usually in normal currency units or cents?
                // Wompi requires cents. My backend `CreateCompleteTransactionUseCase` passes `dto.amount` directly to Wompi `amount_in_cents`.
                // So frontend MUST send CENTS.
                // Wait, if I send 10000 to backend, backend sends 10000 to Wompi. Wompi treats 10000 as $100.00 COP? 
                // Yes, standard is cents. 
                // Product price from backend is stored as number (decimal in DB, but `price` in entity).
                // Let's assume product price in DB is already in functional units (e.g. 10000 COP).
                // If Wompi needs cents, I need to multiply by 100.
                // Let's check backend `CreateProductUseCase`. 
                // `dto.amount` in transaction is used for `transaction.amount`. 
                // Let's assume I send the integer amount representing cents to be safe, or check strictly.
                // Wompi docs says `amount_in_cents`.
                // So if product price is 10000 COP, I should send 10000 * 100 = 1000000 cents.

                // Correction: My backend controller `create-complete-transaction.use-case.ts` :
                // `amount_in_cents: dto.amount,`
                // So YES, I must send cents.

                baseFee: BASE_FEE * 100,
                deliveryFee: DELIVERY_FEE * 100,
                cardInfo,
                deliveryInfo,
                installments
            }));
        }
    };

    const cardBrand = detectCardBrand(cardInfo.number);

    return (
        <div className="flex flex-col h-full">
            {/* Header / Nav */}
            <div className="p-4 flex items-center gap-2 border-b">
                <button onClick={() => step === 2 ? setStep(1) : navigate('/')} className="p-1 hover:bg-gray-100 rounded">
                    <ChevronLeft size={24} />
                </button>
                <h1 className="font-bold text-lg">{step === 1 ? 'Payment Details' : 'Review Summary'}</h1>
            </div>

            <div className="flex-1 p-4 space-y-6">
                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

                {step === 1 && (
                    <>
                        {/* Card Section */}
                        <section className="space-y-4">
                            <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                                <CreditCard size={18} /> Credit Card
                            </h3>

                            <div className="relative">
                                <input
                                    type="text"
                                    name="number"
                                    placeholder="Card Number"
                                    value={cardInfo.number}
                                    onChange={handleCardChange}
                                    className={`w-full p-3 border rounded-lg pl-12 ${touched && !validateCard(cardInfo.number) ? 'border-red-500' : 'border-gray-300'}`}
                                    maxLength={19}
                                />
                                <div className="absolute left-3 top-3.5">
                                    {cardBrand === 'VISA' && <span className="font-bold text-blue-700 text-xs">VISA</span>}
                                    {cardBrand === 'MASTERCARD' && <span className="font-bold text-orange-600 text-xs">MC</span>}
                                    {cardBrand === 'UNKNOWN' && <CreditCard size={20} className="text-gray-400" />}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <input
                                    type="text"
                                    name="cardHolder"
                                    placeholder="Card Holder Name"
                                    value={cardInfo.cardHolder}
                                    onChange={handleCardChange}
                                    className="p-3 border rounded-lg border-gray-300 w-full"
                                />
                                <input
                                    type="text"
                                    name="cvc"
                                    placeholder="CVC"
                                    value={cardInfo.cvc}
                                    onChange={handleCardChange}
                                    maxLength={4}
                                    className="p-3 border rounded-lg border-gray-300 w-full"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <select name="expMonth" value={cardInfo.expMonth} onChange={handleCardChange as any} className="p-3 border rounded-lg bg-white">
                                    <option value="">Month</option>
                                    {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(m => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                                <select name="expYear" value={cardInfo.expYear} onChange={handleCardChange as any} className="p-3 border rounded-lg bg-white">
                                    <option value="">Year</option>
                                    {Array.from({ length: 10 }, (_, i) => String(new Date().getFullYear() + i).slice(-2)).map(y => (
                                        <option key={y} value={y}>20{y}</option>
                                    ))}
                                </select>
                            </div>

                            <select
                                value={installments}
                                onChange={(e) => dispatch(setInstallments(Number(e.target.value)))}
                                className="w-full p-3 border rounded-lg bg-white mt-2"
                            >
                                <option value={1}>1 Installment</option>
                                <option value={6}>6 Installments</option>
                                <option value={12}>12 Installments</option>
                                <option value={24}>24 Installments</option>
                                <option value={36}>36 Installments</option>
                            </select>
                        </section>

                        {/* Delivery Section */}
                        <section className="space-y-4 pt-4 border-t">
                            <h3 className="font-semibold text-gray-700">Delivery Information</h3>
                            <input type="text" name="customerName" placeholder="Full Name" value={deliveryInfo.customerName} onChange={handleDeliveryChange} className="w-full p-3 border rounded-lg" />
                            <input type="email" name="customerEmail" placeholder="Email" value={deliveryInfo.customerEmail} onChange={handleDeliveryChange} className="w-full p-3 border rounded-lg" />
                            <input type="tel" name="phone" placeholder="Phone" value={deliveryInfo.phone} onChange={handleDeliveryChange} className="w-full p-3 border rounded-lg" />
                            <input type="text" name="address" placeholder="Address" value={deliveryInfo.address} onChange={handleDeliveryChange} className="w-full p-3 border rounded-lg" />
                            <input type="text" name="city" placeholder="City" value={deliveryInfo.city} onChange={handleDeliveryChange} className="w-full p-3 border rounded-lg" />
                        </section>
                    </>
                )}

                {step === 2 && selectedProduct && (
                    <div className="space-y-6">
                        <div className="bg-gray-100 p-4 rounded-xl flex gap-4">
                            <div className="w-16 h-16 bg-gray-300 rounded-lg flex-shrink-0"></div>
                            <div>
                                <h3 className="font-bold">{selectedProduct.name}</h3>
                                <p className="text-sm text-gray-600">{selectedProduct.stock} Left</p>
                            </div>
                        </div>

                        <div className="space-y-2 text-sm border-t border-b py-4">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Product</span>
                                <span>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: selectedProduct.currency }).format(selectedProduct.price)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Base Fee</span>
                                <span>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: selectedProduct.currency }).format(BASE_FEE)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Delivery</span>
                                <span>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: selectedProduct.currency }).format(DELIVERY_FEE)}</span>
                            </div>
                            <div className="flex justify-between font-bold text-lg pt-2 border-t mt-2">
                                <span>Total</span>
                                <span>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: selectedProduct.currency }).format(TOTAL)}</span>
                            </div>
                        </div>

                        <div className="p-4 bg-blue-50 rounded-lg text-sm text-blue-800">
                            <strong>Note:</strong> Payment is secured by Wompi. You will be charged {installments} installment(s).
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t bg-white">
                {step === 1 ? (
                    <button onClick={handleNext} className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700">
                        Review Order
                    </button>
                ) : (
                    <button onClick={handlePay} disabled={status === 'processing'} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2">
                        {status === 'processing' ? 'Processing...' : (
                            <>
                                <Lock size={18} /> Pay {new Intl.NumberFormat('es-CO', { style: 'currency', currency: selectedProduct?.currency || 'COP' }).format(TOTAL)}
                            </>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
};

export default CheckoutPage;
