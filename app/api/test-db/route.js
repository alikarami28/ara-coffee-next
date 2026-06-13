import connectDB from '../../../lib/mongodb';
import Product from '../../../models/Product';
import Category from '../../../models/Category';
import User from '../../../models/User';
import Order from '../../../models/Order';

export async function GET() {
    try {
        await connectDB();
        
        const productCount = await Product.countDocuments();
        const categoryCount = await Category.countDocuments();
        const userCount = await User.countDocuments();
        const orderCount = await Order.countDocuments();
        
        return Response.json({
            success: true,
            message: '✅ اتصال به MongoDB برقرار شد',
            products: productCount,
            categories: categoryCount,
            users: userCount,
            orders: orderCount,
        });
    } catch (error) {
        return Response.json({
            success: false,
            message: '❌ خطا در اتصال: ' + error.message,
        }, { status: 500 });
    }
}
