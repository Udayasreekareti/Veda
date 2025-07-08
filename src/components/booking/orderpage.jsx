import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RootContext from '../config/rootcontext';
function generateMockItems(count) {
    const names = {
        'Offerings': ['Coconut', 'Fruits', 'Betel Leaves', 'Flowers', 'Incense Cone'],
        'Pooja Items': ['Kumkum', 'Turmeric', 'Haldi Bowl', 'Prayer Lamp', 'Matchbox'],
        'Fragrance': ['Agarbatti', 'Sandalwood Oil', 'Dhoop Stick', 'Incense Stick', 'Fragrant Powder']
    };

    const categories = Object.keys(names);
    const items = [];

    for (let i = 1; i <= count; i++) {
        const category = categories[Math.floor(Math.random() * categories.length)];
        const nameList = names[category];
        const name = nameList[Math.floor(Math.random() * nameList.length)];
        const price = Math.floor(Math.random() * 90) + 10;
        const image = `https://picsum.photos/seed/${encodeURIComponent(name)}/150/100`;

        items.push({ id: i, name, category, price, image });
    }

    return items;
}
const mockItems = generateMockItems(120);

const StorePage = () => {
    const [cart, setCart] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [paymentConfirmed, setPaymentConfirmed] = useState(false);
    const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '' });
    const [showPaymentSection, setShowPaymentSection] = useState(false);
    const navigate = useNavigate();
    const { setRootContext } = useContext(RootContext);

    const addToCart = (item) => {
        const exists = cart.find((i) => i.id === item.id);
        if (exists) {
            setCart(cart.map((i) => i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
        } else {
            setCart([...cart, { ...item, qty: 1 }]);
        }
    };

    const removeFromCart = (item) => {
        setCart(cart.filter((i) => i.id !== item.id));
    };

    const confirmPayment = () => {
        setPaymentConfirmed(true);
        setRootContext({
            toast: {
                show: true,
                dismiss: true,
                type: "success",
                title: 'Success',
                message: '✅ Payment Successful. Thank you for your order!',
            },
        });
        setTimeout(() => {
            setCart([]);
            navigate('/');
        }, 3000);
    };

    const validateCard = () => {
        const { number, expiry, cvv } = cardDetails;
        const rawNumber = number.replace(/\s/g, '');
        return (
            /^[0-9]{16}$/.test(rawNumber) &&
            /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry) &&
            /^[0-9]{3}$/.test(cvv)
        );
    };

    const cardIcons = {
        Visa: 'https://img.icons8.com/color/48/000000/visa.png',
        MasterCard: 'https://img.icons8.com/color/48/000000/mastercard-logo.png',
        RuPay: 'https://img.icons8.com/external-tal-revivo-color-tal-revivo/48/000000/external-rupay-card-issuer-developed-by-national-payments-corporation-of-india-logo-color-tal-revivo.png',
        Unknown: 'https://img.icons8.com/ios/50/credit-card.png'
    };

    const getCardType = (number) => {
        const cleaned = number.replace(/\D/g, '');
        if (/^4/.test(cleaned)) return 'Visa';
        if (/^5[1-5]/.test(cleaned) || /^2(2[2-9]|[3-6]|7[01]|720)/.test(cleaned)) return 'MasterCard';
        if (/^(60|65|81)/.test(cleaned)) return 'RuPay';
        return cleaned.length >= 4 ? 'Unknown' : '';
    };

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const increaseQty = (itemId) => {
        setCart(cart.map(i => i.id === itemId ? { ...i, qty: i.qty + 1 } : i));
    };

    const decreaseQty = (itemId) => {
        const found = cart.find(i => i.id === itemId);
        if (found.qty === 1) {
            removeFromCart(found);
        } else {
            setCart(cart.map(i => i.id === itemId ? { ...i, qty: i.qty - 1 } : i));
        }
    };

    return (
        <div className="min-h-screen bg-[#fff8ec] p-6">
            <h2 className="text-3xl font-bold text-center text-[#6b2c12] mb-6">🛒 Pooja Items Store</h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 max-h-[calc(100vh-150px)] overflow-y-auto pr-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {mockItems.map((item) => (
                            <div key={item.id} className="bg-white shadow rounded-lg p-4 flex flex-col justify-between">
                                <img src={item.image} alt={item.name} className="h-32 object-cover rounded" />
                                <div className="mt-4">
                                    <h3 className="text-lg font-semibold text-[#6b2c12]">{item.name}</h3>
                                    <p className="text-sm text-[#a87138]">{item.category}</p>
                                    <p className="text-[#ec6c17] font-semibold">₹{item.price}</p>

                                    {cart.find((i) => i.id === item.id) ? (
                                        <p
                                            className="mt-3 text-green-600"
                                            disabled
                                        >
                                            ✔️ Added to Cart
                                        </p>
                                    ) : (
                                        <button
                                            onClick={() => addToCart(item)}
                                            className="mt-3 bg-[#ec6c17] text-white w-full py-1.5 rounded hover:bg-[#d65b10]"
                                        >
                                            Add to Cart
                                        </button>
                                    )}

                                    {/* 
                                    <button
                                        onClick={() => {
                                            addToCart(item);
                                            setShowPaymentSection(true);
                                        }}
                                        className="mt-2 bg-[#6b2c12] text-white w-full py-1.5 rounded hover:bg-[#55200f]"
                                    >
                                        Buy Now
                                    </button> */}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-4 h-fit sticky top-6 max-h-[calc(100vh-150px)] overflow-y-auto">
                    <h4 className="text-2xl font-bold text-[#6b2c12] mb-4">🧺 Cart & Checkout</h4>

                    {cart.length === 0 && !paymentConfirmed ? (
                        <p className="text-gray-500">Cart is empty</p>
                    ) : (
                        <>
                            {cart.map((item) => (
                                <div key={item.id} className="flex items-start gap-3 border-b py-3">
                                    <img src={item.image} alt={item.name} className="w-14 h-14 rounded object-cover border" />
                                    <div className="flex-1">
                                        <h5 className="text-[#6b2c12] font-medium">{item.name}</h5>
                                        <p className="text-sm text-[#a87138]">{item.category}</p>
                                        <p className="text-sm text-[#ec6c17]">₹{item.price} each</p>
                                        <p className="text-sm font-medium text-[#6b2c12]">Total: ₹{item.price * item.qty}</p>
                                        <div className="mt-2 flex items-center gap-2">
                                            {/* Quantity Controls */}
                                            {item.qty > 1 ? (
                                                <>
                                                    <button
                                                        onClick={() => decreaseQty(item.id)}
                                                        className="text-[#6b2c12] text-lg border rounded w-7 h-7"
                                                    >
                                                        −
                                                    </button>
                                                    <span className="text-sm font-medium w-5 text-center">{item.qty}</span>
                                                    <button
                                                        onClick={() => increaseQty(item.id)}
                                                        className="text-[#6b2c12] text-lg border rounded w-7 h-7"
                                                    >
                                                        +
                                                    </button>
                                                    <button
                                                        onClick={() => removeFromCart(item)}
                                                        className="ml-4 text-xs text-red-600 hover:underline"
                                                    >
                                                        Delete
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        onClick={() => removeFromCart(item)}
                                                        className="text-red-600 text-xs hover:underline"
                                                    >
                                                        🗑
                                                    </button>
                                                    <span className="text-sm font-medium w-5 text-center">{item.qty}</span>
                                                    <button
                                                        onClick={() => increaseQty(item.id)}
                                                        className="text-[#6b2c12] text-lg border rounded w-7 h-7 ml-3"
                                                    >
                                                        +
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}


                            {!showPaymentSection ? (
                                <button
                                    onClick={() => setShowPaymentSection(true)}
                                    className="mt-4 bg-[#ec6c17] hover:bg-[#d65b10] text-white w-full py-2 rounded"
                                >
                                    Proceed to Pay
                                </button>
                            ) : (
                                <>
                                    <label className="block text-[#6b2c12] font-semibold mb-1 mt-4">Select Payment Method</label>
                                    <select
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="w-full border border-[#6b2c12] rounded px-3 py-2 text-[#6b2c12]"
                                    >
                                        <option value="card">Card Payment</option>
                                        <option value="online">Online Banking</option>
                                        <option value="other">UPI / Wallet</option>
                                    </select>

                                    {paymentMethod === 'card' && (
                                        <div className="mt-4 space-y-2 text-sm text-[#6b2c12]">
                                            <div className="relative">
                                                <label className="font-medium">Card Number</label>
                                                <img
                                                    src={cardIcons[getCardType(cardDetails.number)]}
                                                    alt="Card Type"
                                                    className="absolute left-3 top-[28px] w-6 h-6"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="1234 5678 9012 3456"
                                                    value={cardDetails.number}
                                                    maxLength={19}
                                                    onChange={(e) => {
                                                        const raw = e.target.value.replace(/\D/g, '');
                                                        const formatted = raw.match(/.{1,4}/g)?.join(' ') ?? '';
                                                        setCardDetails({ ...cardDetails, number: formatted });
                                                    }}
                                                    className="w-full border rounded px-3 py-2 pl-12"
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="w-1/2">
                                                    <label className="font-medium">Expiry (MM/YY)</label>
                                                    <input
                                                        type="text"
                                                        placeholder="MM/YY"
                                                        value={cardDetails.expiry}
                                                        maxLength={5}
                                                        onChange={(e) => {
                                                            let val = e.target.value.replace(/\D/g, '');
                                                            if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
                                                            setCardDetails({ ...cardDetails, expiry: val });
                                                        }}
                                                        className="w-full border rounded px-3 py-2"
                                                    />
                                                </div>
                                                <div className="w-1/2">
                                                    <label className="font-medium">CVV</label>
                                                    <input
                                                        type="text"
                                                        placeholder="CVV"
                                                        value={cardDetails.cvv}
                                                        maxLength={3}
                                                        onChange={(e) =>
                                                            setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })
                                                        }
                                                        className="w-full border rounded px-3 py-2"
                                                    />
                                                </div>
                                            </div>
                                            {cardDetails.number !== "" && !validateCard() && (
                                                <p className="text-red-600">Please enter valid card details (16-digit card, MM/YY, 3-digit CVV)</p>
                                            )}
                                        </div>
                                    )}

                                    {paymentMethod === 'other' && (
                                        <div className="mt-4 text-center">
                                            <p className="text-sm text-[#6b2c12] mb-2">Scan QR Code to pay</p>
                                            <img
                                                src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=temple@upi&pn=TemplePoojaStore"
                                                alt="UPI QR"
                                                className="mx-auto"
                                            />
                                        </div>
                                    )}

                                    <div className="flex justify-between mt-4 text-xl font-semibold">
                                        <span>Total:</span>
                                        <span>₹{total}</span>
                                    </div>

                                    <button
                                        onClick={confirmPayment}
                                        disabled={paymentMethod === 'card' && !validateCard()}
                                        className={`mt-6 w-full py-2 rounded ${paymentMethod === 'card' && !validateCard()
                                            ? 'bg-gray-400 cursor-not-allowed'
                                            : 'bg-[#ec6c17] hover:bg-[#d65b10] text-white'
                                            }`}
                                    >
                                        Confirm Payment
                                    </button>
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StorePage;
