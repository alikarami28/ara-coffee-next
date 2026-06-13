import './globals.css';

export const metadata = {
    title: 'ARA Coffee ☕',
    description: 'سیستم صندوق فروشگاهی و حسابداری',
};

export default function RootLayout({ children }) {
    return (
        <html lang="fa" dir="rtl">
            <body>{children}</body>
        </html>
    );
}
