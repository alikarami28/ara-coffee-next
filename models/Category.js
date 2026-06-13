import mongoose from 'mongoose';

const CategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'نام دسته‌بندی الزامی است'],
        trim: true,
    },
    icon: {
        type: String,
        default: '📂',
    },
    isDefault: {
        type: Boolean,
        default: false,
    },
    displayOrder: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true,
});

export default mongoose.models.Category || mongoose.model('Category', CategorySchema);
