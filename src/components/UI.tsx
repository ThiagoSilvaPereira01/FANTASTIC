import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { colors, radius, shadows, spacing, typography } from '../theme/tokens';

export type BadgeTone =
  | 'pink'
  | 'mint'
  | 'lavender'
  | 'butter'
  | 'sky'
  | 'peach'
  | 'danger'
  | 'neutral';

const TONE_MAP: Record<BadgeTone, { bg: string; text: string }> = {
  pink: { bg: colors.pastel.pinkBg, text: colors.pastel.pinkText },
  mint: { bg: colors.pastel.mintBg, text: colors.pastel.mintText },
  lavender: { bg: colors.pastel.lavenderBg, text: colors.pastel.lavenderText },
  butter: { bg: colors.pastel.butterBg, text: colors.pastel.butterText },
  sky: { bg: colors.pastel.skyBg, text: colors.pastel.skyText },
  peach: { bg: colors.pastel.peachBg, text: colors.pastel.peachText },
  danger: { bg: colors.status.dangerBg, text: colors.status.dangerText },
  neutral: { bg: colors.status.neutralBg, text: colors.status.neutralText },
};

export const Card: React.FC<{
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}> = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export const Badge: React.FC<{
  label: string;
  tone?: BadgeTone;
}> = ({ label, tone = 'neutral' }) => {
  const palette = TONE_MAP[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
};

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
}> = ({ title, subtitle, rightElement }) => (
  <View style={styles.sectionHeader}>
    <View style={{ flex: 1 }}>
      <Text style={typography.section}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
    {rightElement}
  </View>
);

export const PillButton: React.FC<{
  label: string;
  onPress: () => void;
  tone?: BadgeTone;
  active?: boolean;
  style?: StyleProp<ViewStyle>;
}> = ({ label, onPress, tone = 'pink', active = true, style }) => {
  const palette = TONE_MAP[tone];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pillButton,
        active
          ? { backgroundColor: palette.bg, borderColor: palette.bg }
          : { backgroundColor: colors.background, borderColor: colors.borderStrong },
        pressed && { opacity: 0.78 },
        style,
      ]}
    >
      <Text
        style={[
          styles.pillButtonText,
          { color: active ? palette.text : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

export const BrandHeader: React.FC<{
  subtitle: string;
  rightSlot?: React.ReactNode;
}> = ({ subtitle, rightSlot }) => (
  <View style={styles.brandHeader}>
    <View>
      <View style={styles.brandMarkRow}>
        <View style={styles.pastelDots}>
          <View style={[styles.dot, { backgroundColor: colors.pastel.pinkText }]} />
          <View style={[styles.dot, { backgroundColor: colors.pastel.butterText }]} />
          <View style={[styles.dot, { backgroundColor: colors.pastel.mintText }]} />
          <View style={[styles.dot, { backgroundColor: colors.pastel.lavenderText }]} />
        </View>
        <Text style={styles.brandName}>Funtastic</Text>
      </View>
      <Text style={styles.brandSubtitle}>{subtitle}</Text>
    </View>
    {rightSlot}
  </View>
);

export const ProgressBar: React.FC<{
  progress: number; // 0 a 1
  tone?: BadgeTone;
}> = ({ progress, tone = 'mint' }) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const palette = TONE_MAP[tone];
  return (
    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          { width: `${Math.round(clamped * 100)}%`, backgroundColor: palette.text },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.card,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.sm + 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  pillButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brandMarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pastelDots: {
    flexDirection: 'row',
    gap: 3,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    opacity: 0.75,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  brandSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  progressTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
