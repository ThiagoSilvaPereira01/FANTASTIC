import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, PillButton, SectionHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { colors, spacing, typography } from '../theme/tokens';
import { ScheduleConfirmation, UserRole } from '../types/domain';

const ROLE_LABELS: Record<UserRole, string> = {
  dona: 'Administração',
  monitor: 'Monitor',
  recreador: 'Recreador',
  cozinha: 'Cozinha',
  montagem: 'Montagem',
  limpeza: 'Limpeza',
};

const CONFIRMATION_META: Record<
  ScheduleConfirmation,
  { label: string; tone: 'mint' | 'butter' | 'danger' | 'neutral' }
> = {
  confirmado: { label: 'Confirmado', tone: 'mint' },
  pendente: { label: 'Aguardando', tone: 'butter' },
  substituicao_solicitada: { label: 'Substituição', tone: 'danger' },
  substituido: { label: 'Substituído', tone: 'neutral' },
};

export const TeamScreen: React.FC = () => {
  const { parties, staff, schedules, notices, updateScheduleConfirmation } = useApp();
  const [selectedPartyId, setSelectedPartyId] = useState(parties[0]?.id ?? '');

  const partySchedules = schedules.filter((s) => s.partyId === selectedPartyId);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={typography.hero}>Equipe e Escalas</Text>
      <Text style={styles.lead}>
        Escala por festa, funções, confirmação de presença e avisos de substituição (sem registro de ponto).
      </Text>

      {/* Seletor de Festa */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, marginTop: spacing.md }}
      >
        {parties.map((p) => (
          <PillButton
            key={p.id}
            label={`${p.eventDate.slice(8, 10)}/${p.eventDate.slice(5, 7)} • ${p.title.split('(')[0].trim()}`}
            tone="sky"
            active={selectedPartyId === p.id}
            onPress={() => setSelectedPartyId(p.id)}
          />
        ))}
      </ScrollView>

      {/* Escalados na Festa */}
      <SectionHeader
        title="Escalados no Evento"
        subtitle={`${partySchedules.length} colaboradores vinculados`}
      />
      <View style={{ gap: spacing.md }}>
        {partySchedules.map((sc) => {
          const member = staff.find((st) => st.id === sc.staffId);
          if (!member) return null;
          const statusMeta = CONFIRMATION_META[sc.confirmation];

          return (
            <Card key={sc.id} style={{ gap: 8 }}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>{member.fullName}</Text>
                  <Text style={styles.memberPhone}>{member.phone}</Text>
                </View>
                <Badge label={ROLE_LABELS[sc.assignedRole]} tone={member.pastelTone} />
              </View>

              <Text style={styles.taskText}>{sc.taskSummary}</Text>

              {sc.substitutionNote ? (
                <View style={styles.subAlert}>
                  <Text style={styles.subAlertText}>
                    Aviso de substituição: {sc.substitutionNote}
                  </Text>
                </View>
              ) : null}

              <View style={styles.rowBetween}>
                <Badge label={statusMeta.label} tone={statusMeta.tone} />
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {sc.confirmation !== 'confirmado' && (
                    <PillButton
                      label="Confirmar"
                      tone="mint"
                      onPress={() => updateScheduleConfirmation(sc.id, 'confirmado')}
                    />
                  )}
                  {sc.confirmation !== 'substituicao_solicitada' && (
                    <PillButton
                      label="Substituir"
                      tone="peach"
                      active={false}
                      onPress={() =>
                        updateScheduleConfirmation(
                          sc.id,
                          'substituicao_solicitada',
                          'Substituição solicitada pelo painel.'
                        )
                      }
                    />
                  )}
                </View>
              </View>
            </Card>
          );
        })}
      </View>

      {/* Mural de Avisos */}
      <SectionHeader
        title="Avisos para a Equipe"
        subtitle="Comunicados ativos no painel dos funcionários"
      />
      <View style={{ gap: spacing.sm + 4 }}>
        {notices.map((notice) => (
          <Card key={notice.id} style={{ gap: 6 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.noticeTitle}>{notice.title}</Text>
              <Text style={typography.caption}>{notice.createdAt}</Text>
            </View>
            <Text style={styles.taskText}>{notice.body}</Text>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  lead: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  memberPhone: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  taskText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  subAlert: {
    backgroundColor: colors.status.dangerBg,
    borderRadius: 10,
    padding: 10,
  },
  subAlertText: {
    fontSize: 12,
    color: colors.status.dangerText,
    lineHeight: 17,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
});
