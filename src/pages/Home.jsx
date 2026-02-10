import { Link } from 'react-router-dom';

export default function Home() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex flex-col items-center justify-center text-white p-4">
            <h1 className="text-5xl font-bold mb-6">E-Learning Platform</h1>
            <p className="text-xl mb-8 text-center max-w-2xl">
                Platform pembelajaran modern untuk masa depan yang lebih cerah via React & Firebase.
            </p>

            <div className="flex gap-4">
                <Link to="/login" className="px-6 py-3 bg-white text-indigo-600 rounded-lg font-semibold shadow-lg hover:bg-gray-100 transition">
                    Login
                </Link>
            </div>
        </div>
    );
}
