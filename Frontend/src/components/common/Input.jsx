import { AlertCircle } from "lucide-react";

const Input = ({
  type = "text", // text, email, password, number
  label,
  placeholder,
  value,
  onChange,
  error,
  disabled = false,
  required = false,
  className = "",
  name,
  id,
}) => {
  const inputId = id || name || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          {label}
          {required && <span className="text-red-600 ml-1">*</span>}
        </label>
      )}

      {/* Input Field */}
      <input
        id={inputId}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`
          w-full px-4 py-2 border rounded-lg
          focus:outline-none focus:ring-2 focus:ring-blue-600
          transition duration-200
          ${error ? "border-red-500 focus:ring-red-600" : "border-gray-300"}
          ${disabled ? "bg-gray-100 cursor-not-allowed text-gray-500" : ""}
          ${className}
        `}
      />

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-1 text-red-600 text-sm mt-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default Input;
