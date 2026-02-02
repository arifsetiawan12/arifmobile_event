import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function Home() {
    const { isAuthenticated, user, logout } = useAuthStore();

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-blue-600">Tiket Event</h1>
                    <div className="flex gap-4 items-center">
                        {isAuthenticated ? (
                            <>
                                <span className="text-gray-700">Halo, {user?.name}</span>
                                <button
                                    onClick={logout}
                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="px-4 py-2 text-blue-600 hover:text-blue-700 transition"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-5xl font-bold mb-4">Selamat Datang di Tiket Event</h1>
                    <p className="text-xl mb-8">Temukan event terbaik di sekitar Anda</p>
                    {!isAuthenticated && (
                        <Link
                            to="/register"
                            className="inline-block px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition"
                        >
                            Mulai Sekarang
                        </Link>
                    )}
                </div>
            </div>

            {/* Content Section */}
            <div className="container mx-auto px-4 py-12">
                <h2 className="text-3xl font-bold mb-8">Event Tersedia</h2>

                {/* Placeholder untuk event list */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                            <div className="h-48 bg-gradient-to-br from-blue-400 to-purple-400 rounded-lg mb-4"></div>
                            <h3 className="text-xl font-semibold mb-2">Event {i}</h3>
                            <p className="text-gray-600 mb-4">Deskripsi event akan ditampilkan di sini</p>
                            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                                Lihat Detail
                            </button>
                        </div>
                    ))}
                </div>

                <div className="mt-8 p-6 bg-blue-50 rounded-lg">
                    <p className="text-gray-700">
                        <strong>📝 Catatan:</strong> Halaman ini masih dalam pengembangan.
                        Integrasi dengan backend API akan ditambahkan selanjutnya.
                    </p>
                </div>
            </div>
        </div>
    );
}
