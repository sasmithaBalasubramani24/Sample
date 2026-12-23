import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';

function StatTile({ value, label, accentColor, bgColor }) {
  return (
    <View style={[styles.tile, { backgroundColor: bgColor }]}>
      <Text style={[styles.tileValue, { color: accentColor }]}>{value}</Text>
      <Text style={styles.tileLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

export default function SummaryCards({ summary }) {
  const percent = Math.round((summary.progressRatio || 0) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <StatTile
          value={summary.total}
          label="Total Problems"
          accentColor={colors.primary}
          bgColor={colors.primaryLight}
        />
        <StatTile
          value={summary.solved}
          label="Solved"
          accentColor={colors.success}
          bgColor={colors.successLight}
        />
        <StatTile
          value={summary.needsPractice}
          label="Needs Practice"
          accentColor={colors.warning}
          bgColor={colors.warningLight}
        />
        <StatTile
          value={summary.topicsCovered}
          label="Topics Covered"
          accentColor={colors.secondary}
          bgColor={colors.secondaryLight}
        />
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>{summary.progressText}</Text>
          <Text style={styles.progressPercent}>{percent}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${percent}%` }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tile: {
    flex: 1,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs + 2,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  tileValue: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.extrabold,
    marginBottom: 2,
  },
  tileLabel: {
    fontSize: 11,
    color: colors.text,
    fontWeight: fontWeights.semibold,
    textAlign: 'center',
    lineHeight: 14,
  },
  progressCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  progressText: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
  progressPercent: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  progressTrack: {
    height: 10,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: borderRadius.pill,
    backgroundColor: colors.success,
  },
});
