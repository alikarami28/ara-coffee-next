import connectDB from '../../../lib/mongodb';
import Product from '../../../models/Product';

export async function GET() {
    try {
        await connectDB();
        const products = await Product.find({}).sort({ displayOrder: 1 });
        return Response.json({ success: true, products });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await connectDB();
        const body = await request.json();
        
        const product = await Product.create({
            name: body.name,
            categoryId: body.categoryId,
            price: body.price,
            description: body.description || '',
            image: body.image || '',
            isActive: body.isActive !== false,
            displayOrder: body.displayOrder || 0,
        });
        
        return Response.json({ success: true, message: '✅ محصول ایجاد شد', product }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}
