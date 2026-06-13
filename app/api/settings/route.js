import connectDB from '../../../lib/mongodb';
import Category from '../../../models/Category';

export async function GET() {
    try {
        await connectDB();
        
        const categories = await Category.find({}).sort({ displayOrder: 1 });
        
        const settings = {
            cafeName: 'ARA Coffee',
            address: 'تهران، خیابان ولیعصر',
            phone: '۰۹۹۲۸۹۹۱۲۷۴',
            currency: 'تومان',
            taxRate: 10,
            categories: categories,
        };
        
        return Response.json(settings);
    } catch (error) {
        return Response.json({ cafeName: 'ARA Coffee' });
    }
}
