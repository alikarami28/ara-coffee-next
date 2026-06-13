import connectDB from '../../../../lib/mongodb';
import Category from '../../../../models/Category';
import Product from '../../../../models/Product';

export async function PUT(request, { params }) {
    try {
        await connectDB();
        const { id } = await params;
        const body = await request.json();
        
        const category = await Category.findByIdAndUpdate(id, body, { new: true });
        if (!category) {
            return Response.json({ success: false, message: 'دسته‌بندی یافت نشد' }, { status: 404 });
        }
        
        return Response.json({ success: true, message: '✅ دسته‌بندی بروزرسانی شد', category });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        await connectDB();
        const { id } = await params;
        
        const category = await Category.findById(id);
        if (!category) {
            return Response.json({ success: false, message: 'دسته‌بندی یافت نشد' }, { status: 404 });
        }
        
        if (category.isDefault) {
            return Response.json({ success: false, message: 'دسته‌بندی پیش‌فرض قابل حذف نیست' }, { status: 400 });
        }
        
        const productCount = await Product.countDocuments({ categoryId: id });
        if (productCount > 0) {
            return Response.json({ success: false, message: `این دسته‌بندی ${productCount} محصول دارد` }, { status: 400 });
        }
        
        await Category.findByIdAndDelete(id);
        return Response.json({ success: true, message: '🗑️ دسته‌بندی حذف شد' });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}
