import React from 'react';
import { StyleSheet, Text, ActivityIndicator, Pressable, View } from 'react-native';
import Colors from '../constants/Colors';

const CustomButton = ({
  title,
  onPress,
  type = 'primary', // 'primary' | 'secondary' | 'outline' | 'text' | 'danger'
  loading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const getButtonStyle = () => {
    if (disabled) return styles.disabledButton;
    switch (type) {
      case 'secondary': return styles.secondaryButton;
      case 'outline': return styles.outlineButton;
      case 'text': return styles.textButton;
      case 'danger': return styles.dangerButton;
      case 'primary':
      default:
        return styles.primaryButton;
    }
  };

  const getTextStyle = () => {
    if (disabled) return styles.disabledText;
    switch (type) {
      case 'outline': return styles.outlineText;
      case 'text': return styles.textBtnText;
      case 'secondary': return styles.secondaryText;
      case 'danger': return styles.dangerText;
      case 'primary':
      default:
        return styles.primaryText;
    }
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.baseButton,
        getButtonStyle(),
        pressed && !disabled && !loading && styles.pressed,
        style,
      ]}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={type === 'outline' || type === 'text' ? Colors.primary : Colors.white}
        />
      ) : (
        <Text style={[styles.baseText, getTextStyle(), textStyle]}>{title}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  baseButton: {
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 16,
    transition: 'all 0.2s ease',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  baseText: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: Colors.primary,
  },
  primaryText: {
    color: Colors.white,
  },
  secondaryButton: {
    backgroundColor: Colors.secondary,
  },
  secondaryText: {
    color: Colors.white,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  outlineText: {
    color: Colors.primary,
  },
  textButton: {
    backgroundColor: 'transparent',
    height: 'auto',
    paddingHorizontal: 0,
    paddingVertical: 8,
  },
  textBtnText: {
    color: Colors.primary,
  },
  dangerButton: {
    backgroundColor: Colors.danger,
  },
  dangerText: {
    color: Colors.white,
  },
  disabledButton: {
    backgroundColor: Colors.gray300,
  },
  disabledText: {
    color: Colors.gray500,
  },
});

export default CustomButton;
