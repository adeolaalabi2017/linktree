'use client';

import {
  FaCalendarAlt,
  FaLinkedin,
  FaEnvelope,
  FaBullseye,
  FaChartBar,
  FaBook,
  FaPenFancy,
  FaUser,
} from 'react-icons/fa';
import { IconType } from 'react-icons';

const iconMap: Record<string, IconType> = {
  FaCalendarAlt,
  FaLinkedin,
  FaEnvelope,
  FaBullseye,
  FaChartBar,
  FaBook,
  FaPenFancy,
  FaUser,
};

interface LinkIconProps {
  iconName: string;
  className?: string;
}

export function LinkIcon({ iconName, className = '' }: LinkIconProps) {
  const IconComponent = iconMap[iconName];
  
  if (!IconComponent) {
    // Fallback to a default icon if not found
    return <FaUser className={className} />;
  }
  
  // TypeScript workaround: cast to any to allow className prop
  const Icon = IconComponent as IconType;
  return <Icon className={className} />;
}

