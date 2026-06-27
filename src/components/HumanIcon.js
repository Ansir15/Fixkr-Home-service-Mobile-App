import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import Colors from '../constants/Colors';

const ICONS = {
  beauty: 'cut-outline',
  cleaning: 'home-outline',
  dashboard: 'speedometer-outline',
  electrical: 'flash-outline',
  plumbing: 'water-outline',
  repair: 'construct-outline',
  speedometer: 'speedometer-outline',
};

const HumanIcon = ({ name, ...props }) => {
  const iconName = ICONS[name] || name || 'ellipse-outline';
  const { color = Colors.primary, style, ...iconProps } = props;

  return (
    <Ionicons
      name={iconName}
      color={color}
      style={[
        {
          textShadowColor: 'rgba(0, 0, 0, 0.22)',
          textShadowOffset: { width: 0, height: 1.5 },
          textShadowRadius: 1.5,
        },
        style,
      ]}
      {...iconProps}
    />
  );
};

export default HumanIcon;
