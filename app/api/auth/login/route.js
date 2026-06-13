import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(request) {
    try {
        await connectDB();
        const body = await request.json();
        const { username, password } = body;

        if (!username || !password) {
            return Response.json({ success: false, message: 'نام کاربری و رمز عبور الزامی است' }, { status: 400 });
        }

        const user = await User.findOne({ username, isActive: true });
        if (!user) {
            return Response.json({ success: false, message: 'نام کاربری یا رمز عبور اشتباه است' }, { status: 401 });
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
            return Response.json({ success: false, message: 'نام کاربری یا رمز عبور اشتباه است' }, { status: 401 });
        }

        const token = jwt.sign(
            { userId: user._id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        return Response.json({
            success: true,
            message: '✅ ورود موفق',
            token,
            user: { id: user._id, username: user.username, role: user.role }
        });
    } catch (error) {
        return Response.json({ success: false, message: error.message }, { status: 500 });
    }
}
