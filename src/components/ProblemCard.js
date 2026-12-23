import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';
import { getTopicColor } from '../utils/mathUtils';
import { DifficultyBadge, StatusBadge, TopicBadge } from './StatusBadge';

function formatShortDate(isoString) {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export default function ProblemCard({ problem, onPress, style }) {
  const topicColor = getTopicColor(problem.topic);

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[styles.card, { borderLeftColor: topicColor }, style]}
    >
      <View style={styles.topRow}>
        <View style={styles.badgesRow}>
          <TopicBadge topic={problem.topic} style={styles.badgeGap} />
          <DifficultyBadge difficulty={problem.difficulty} />
        </View>
        <StatusBadge problem={problem} />
      </View>

      <Text style={styles.question} numberOfLines={2}>
        {problem.question}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.dateText}>{formatShortDate(problem.createdAt)}</Text>
        <View style={[styles.ctaButton, { backgroundColor: `${topicColor}14` }]}>
          <Text style={[styles.ctaText, { color: topicColor }]}>View Solution</Text>
          <Ionicons name="arrow-forward" size={14} color={topicColor} style={styles.ctaIcon} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm + 2,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  badgeGap: {
    marginRight: spacing.xs + 2,
  },
  question: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.text,
    lineHeight: 24,
    marginBottom: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
    fontWeight: fontWeights.medium,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.pill,
  },
  ctaText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
  },
  ctaIcon: {
    marginLeft: 4,
  },
});
