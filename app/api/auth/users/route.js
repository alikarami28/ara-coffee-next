import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';
import bcrypt from 'bcryptjs';

export async function GET() {
    try {
        await connectDB();
        const users = await User.find({}).select('-passwordHash');
        return Response.json({ success: true, users });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}

export async function PUT(request) {
    try {
        await connectDB();
        const body = await request.json();
        const { userId, password } = body;

        const user = await User.findById(userId);
        if (!user) {
            return Response.json({ success: false, message: 'کاربر یافت نشد' }, { status: 404 });
        }

        if (password) {
            user.passwordHash = await bcrypt.hash(password, 10);
            await user.save();
        }

        return Response.json({ success: true, message: '✅ کاربر بروزرسانی شد' });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}

export async function DELETE(request) {
    try {
        await connectDB();
        const body = await request.json();
        const { userId } = body;

        const user = await User.findById(userId);
        if (!user) {
            return Response.json({ success: false, message: 'کاربر یافت نشد' }, { status: 404 });
        }

        if (user.role === 'admin') {
            const adminCount = await User.countDocuments({ role: 'admin' });
            if (adminCount <= 1) {
                return Response.json({ success: false, message: 'نمی‌توان آخرین مدیر را حذف کرد' }, { status: 400 });
            }
        }

        await User.findByIdAndDelete(userId);
        return Response.json({ success: true, message: '🗑️ کاربر حذف شد' });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}
