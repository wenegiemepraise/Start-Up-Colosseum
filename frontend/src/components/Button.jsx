import React from 'react';

const Button = ({ 
    label,
    actionType,
    params = {},
    onAction,
    disabled = false,
    type = 'button',
}) => {
    const handleClick = (event) => {
        if (disabled) return;
        // debug helper: log clicks
        // console.log('Button clicked', { actionType, params });
        if (typeof onAction === 'function') onAction(actionType, params, event);
    };
    return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled}
      className="px-4 py-2 bg-amber-800 text-white rounded hover:bg-amber-700 disabled:opacity-50 font-monocraft"
    >
      {label}
    </button>
  );
};
export default Button;