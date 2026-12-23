import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { borderRadius, colors, fontSizes, fontWeights, spacing } from '../theme';
import { getStatusMeta, getTopicColor } from '../utils/mathUtils';

export function StatusBadge({ problem, status, style }) {
  const meta = getStatusMeta(status || problem);
  return (
    <View style={[styles.badge, { backgroundColor: meta.backgroundColor }, style]}>
      <Ionicons name={meta.icon} size={13} color={meta.color} style={styles.icon} />
      <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

export function TopicBadge({ topic, style }) {
  const color = getTopicColor(topic);
  return (
    <View style={[styles.badge, { backgroundColor: `${color}1A` }, style]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.badgeText, { color }]}>{topic || 'General'}</Text>
    </View>
  );
}

export function DifficultyBadge({ difficulty = 'Medium', style }) {
  const palette =
    difficulty === 'Easy'
      ? { color: colors.success, bg: colors.successLight }
      : difficulty === 'Hard'
        ? { color: colors.danger, bg: colors.dangerLight }
        : { color: colors.warning, bg: colors.warningLight };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.badgeText, { color: palette.color }]}>{difficulty}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  icon: {
    marginRight: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5,
  },
  badgeText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
});
