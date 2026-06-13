import connectDB from '../../../lib/mongodb';
import Category from '../../../models/Category';

export async function GET() {
    try {
        await connectDB();
        const categories = await Category.find({}).sort({ displayOrder: 1 });
        return Response.json({ success: true, categories });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await connectDB();
        const body = await request.json();
        
        const category = await Category.create({
            name: body.name,
            icon: body.icon || '📂',
            isDefault: body.isDefault || false,
            displayOrder: body.displayOrder || 0,
        });
        
        return Response.json({ success: true, message: '✅ دسته‌بندی ایجاد شد', category }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}
