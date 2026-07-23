import { Loader } from "lucide-react";

const Button = ({
  children,
  type = "button",
  variant = "primary", // primary, secondary, danger, success
  size = "md", // sm, md, lg
  disabled = false,
  loading = false,
  onClick,
  className = "",
  fullWidth = false,
}) => {
  // Base styles
  const baseStyles =
    "font-semibold rounded-lg transition duration-200 flex items-center justify-center gap-2";

  // Variant styles
  const variantStyles = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400",
    secondary:
      "bg-gray-300 text-gray-800 hover:bg-gray-400 disabled:bg-gray-200",
    danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-400",
    success: "bg-green-600 text-white hover:bg-green-700 disabled:bg-green-400",
  };

  // Size styles
  const sizeStyles = {
    sm: "px-3 py-1 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
  };

  // Width style
  const widthStyle = fullWidth ? "w-full" : "";

  // Combine all styles
  const combinedStyles = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyle} ${className}`;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={combinedStyles}
    >
      {loading && <Loader size={18} className="animate-spin" />}
      {children}
    </button>
  );
};

export default Button;
