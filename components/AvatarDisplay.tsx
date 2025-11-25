import React from 'react';
import { CharacterType } from '../types';
import { Wand2, Crown, Bot, Zap } from 'lucide-react';

interface AvatarDisplayProps {
  type: CharacterType;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({ type, size = 'md', className = '' }) => {
  const getIcon = () => {
    const iconSize = size === 'sm' ? 24 : size === 'md' ? 48 : size === 'lg' ? 64 : 96;
    switch (type) {
      case CharacterType.WIZARD: return <Wand2 size={iconSize} />;
      case CharacterType.PRINCESS: return <Crown size={iconSize} />;
      case CharacterType.ROBOT: return <Bot size={iconSize} />;
      case CharacterType.SUPERHERO: return <Zap size={iconSize} />;
    }
  };

  const getColors = () => {
    switch (type) {
      case CharacterType.WIZARD: return 'bg-purple-600 border-purple-400 text-purple-100';
      case CharacterType.PRINCESS: return 'bg-pink-500 border-pink-300 text-pink-100';
      case CharacterType.ROBOT: return 'bg-blue-500 border-blue-300 text-blue-100';
      case CharacterType.SUPERHERO: return 'bg-red-600 border-yellow-400 text-yellow-100';
    }
  };

  const sizeClasses = {
    sm: 'w-10 h-10 border-2',
    md: 'w-20 h-20 border-4',
    lg: 'w-32 h-32 border-4',
    xl: 'w-48 h-48 border-8',
  };

  return (
    <div className={`rounded-full flex items-center justify-center shadow-lg ${getColors()} ${sizeClasses[size]} ${className}`}>
      {getIcon()}
    </div>
  );
};
