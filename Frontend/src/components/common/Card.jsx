const Card = ({
  children,
  title,
  subtitle,
  footer,
  padding = "p-6",
  className = "",
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg shadow hover:shadow-md transition ${padding} ${className} ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      {/* Card Header */}
      {title && (
        <div className="mb-4 pb-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
        </div>
      )}

      {/* Card Content */}
      <div className="text-gray-700">{children}</div>

      {/* Card Footer */}
      {footer && (
        <div className="mt-4 pt-4 border-t border-gray-200">{footer}</div>
      )}
    </div>
  );
};

export default Card;
