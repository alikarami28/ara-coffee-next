import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
    },
    productName: String,
    unitPrice: Number,
    discountedUnitPrice: Number,
    quantity: Number,
    totalPrice: Number,
    discountedTotal: Number,
});

const OrderSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true,
    },
    items: [OrderItemSchema],
    subtotal: {
        type: Number,
        required: true,
    },
    taxRate: {
        type: Number,
        default: 10,
    },
    taxAmount: {
        type: Number,
        default: 0,
    },
    discountPercent: {
        type: Number,
        default: 0,
    },
    discountAmount: {
        type: Number,
        default: 0,
    },
    finalAmount: {
        type: Number,
        required: true,
    },
    cashierId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'Card'],
        default: 'Cash',
    },
}, {
    timestamps: true,
});

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
