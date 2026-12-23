import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';

const VARIANTS = {
  primary: {
    bg: colors.primary,
    border: colors.primary,
    text: colors.white,
    shadow: shadows.md,
  },
  secondary: {
    bg: colors.secondary,
    border: colors.secondary,
    text: colors.white,
    shadow: shadows.sm,
  },
  success: {
    bg: colors.success,
    border: colors.success,
    text: colors.white,
    shadow: shadows.sm,
  },
  danger: {
    bg: colors.danger,
    border: colors.danger,
    text: colors.white,
    shadow: shadows.sm,
  },
  outline: {
    bg: colors.white,
    border: colors.primary,
    text: colors.primary,
    shadow: null,
  },
  soft: {
    bg: colors.primaryLight,
    border: colors.primaryLight,
    text: colors.primaryDark,
    shadow: null,
  },
  ghost: {
    bg: 'transparent',
    border: 'transparent',
    text: colors.primary,
    shadow: null,
  },
};

export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  fullWidth = true,
  size = 'md',
  style,
  textStyle,
  testID,
}) {
  const palette = VARIANTS[variant] || VARIANTS.primary;
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      activeOpacity={0.82}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.button,
        size === 'sm' && styles.buttonSm,
        size === 'lg' && styles.buttonLg,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
        !isDisabled && palette.shadow,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <Ionicons
              name={icon}
              size={size === 'sm' ? 16 : 20}
              color={palette.text}
              style={styles.icon}
            />
          ) : null}
          <Text
            style={[
              styles.text,
              size === 'sm' && styles.textSm,
              size === 'lg' && styles.textLg,
              { color: palette.text },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSm: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.sm,
  },
  buttonLg: {
    minHeight: 56,
    borderRadius: borderRadius.lg,
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: spacing.sm,
  },
  text: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
  },
  textSm: {
    fontSize: fontSizes.sm,
  },
  textLg: {
    fontSize: fontSizes.lg,
  },
  disabled: {
    opacity: 0.5,
  },
});
