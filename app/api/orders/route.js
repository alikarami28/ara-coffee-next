import connectDB from '../../../lib/mongodb';
import Order from '../../../models/Order';

export async function GET() {
    try {
        await connectDB();
        const orders = await Order.find({}).sort({ createdAt: -1 });
        return Response.json({ success: true, orders });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await connectDB();
        const body = await request.json();

        const invoiceNumber = 'ARA-' + Date.now().toString().slice(-8) + '-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0');

        const order = await Order.create({
            ...body,
            invoiceNumber,
        });

        return Response.json({ success: true, message: '✅ سفارش ثبت شد', order }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}
