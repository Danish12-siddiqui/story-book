import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 sm:p-12 border-2 border-white/50 ${className}`}>
      {children}
    </div>
  );
};

export default Card;
