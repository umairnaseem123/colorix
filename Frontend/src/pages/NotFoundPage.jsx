import { Link } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="text-center">
        {/* 404 Number */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-blue-600 opacity-80">404</h1>
          <p className="text-2xl font-semibold text-gray-800 mt-2">
            Page Not Found
          </p>
        </div>

        {/* Description */}
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          Oops! The page you're looking for doesn't exist. It might have been
          moved or deleted.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {/* Go Home Button */}
          <Link
            to="/"
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            <Home size={20} />
            Go to Dashboard
          </Link>

          {/* Go Back Button */}
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 bg-gray-300 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-400 transition font-semibold"
          >
            <ArrowLeft size={20} />
            Go Back
          </button>
        </div>

        {/* Helpful Links */}
        <div className="mt-12 pt-8 border-t border-gray-300">
          <p className="text-gray-600 mb-4">Need help? Try these links:</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm">
            <Link to="/" className="text-blue-600 hover:underline">
              Dashboard
            </Link>
            <span className="text-gray-400">•</span>
            <a
              href="mailto:support@colorix.ai"
              className="text-blue-600 hover:underline"
            >
              Contact Support
            </a>
            <span className="text-gray-400">•</span>
            <a href="#" className="text-blue-600 hover:underline">
              Documentation
            </a>
          </div>
        </div>

        {/* Illustration */}
        <div className="mt-12">
          <div className="inline-block">
            <div className="text-6xl">🧵</div>
            <p className="text-gray-600 mt-2 text-sm">
              ColorIX - Defect Detection
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
