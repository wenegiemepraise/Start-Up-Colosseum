import React from 'react';

const Button = ({ 
    label,
    actionType,
    params = {},
    onAction,
    disabled = false,
}) => {
    const handleClick = () => {
        if (disabled) return;
        onAction(actionType, params);
    };
    return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
    >
      {label}
    </button>
  );
};
export default Button;