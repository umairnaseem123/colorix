const Spinner = ({
  size = "md", // sm, md, lg
  color = "blue", // blue, red, green, gray
  fullScreen = false,
  message = "Loading...",
}) => {
  // Size styles
  const sizeStyles = {
    sm: "w-6 h-6 border-2",
    md: "w-12 h-12 border-4",
    lg: "w-16 h-16 border-4",
  };

  // Color styles
  const colorStyles = {
    blue: "border-blue-300 border-t-blue-600",
    red: "border-red-300 border-t-red-600",
    green: "border-green-300 border-t-green-600",
    gray: "border-gray-300 border-t-gray-600",
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Spinner Circle */}
      <div
        className={`rounded-full animate-spin ${sizeStyles[size]} ${colorStyles[color]}`}
      ></div>

      {/* Message */}
      {message && (
        <p className="text-gray-600 text-sm font-medium">{message}</p>
      )}
    </div>
  );

  // If fullScreen, wrap with full screen background
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Spinner;
