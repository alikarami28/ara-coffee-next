import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';
import bcrypt from 'bcryptjs';

export async function POST(request) {
    try {
        await connectDB();
        const body = await request.json();
        const { username, password, role } = body;

        if (!username || !password) {
            return Response.json({ success: false, message: 'نام کاربری و رمز عبور الزامی است' }, { status: 400 });
        }

        if (username.length < 3) {
            return Response.json({ success: false, message: 'نام کاربری حداقل ۳ کاراکتر' }, { status: 400 });
        }

        if (password.length < 4) {
            return Response.json({ success: false, message: 'رمز عبور حداقل ۴ کاراکتر' }, { status: 400 });
        }

        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return Response.json({ success: false, message: 'این نام کاربری قبلاً استفاده شده' }, { status: 400 });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            passwordHash,
            role: role || 'cashier',
        });

        return Response.json({
            success: true,
            message: '✅ کاربر جدید ایجاد شد',
            user: { id: user._id, username: user.username, role: user.role }
        }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}
