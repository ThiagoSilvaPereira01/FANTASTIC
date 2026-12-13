import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, PillButton, SectionHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { colors, radius, spacing, typography } from '../theme/tokens';

export const EmployeeHomeScreen: React.FC = () => {
  const {
    currentEmployeeId,
    staff,
    parties,
    schedules,
    checklists,
    notices,
    toggleChecklistItem,
    updateScheduleConfirmation,
  } = useApp();

  const me = staff.find((s) => s.id === currentEmployeeId) ?? staff[0];
  const mySchedule =
    schedules.find((s) => s.staffId === me.id) ?? schedules[0];
  const nextParty =
    parties.find((p) => p.id === mySchedule?.partyId) ?? parties[0];

  const teammates = schedules
    .filter((s) => s.partyId === nextParty?.id && s.staffId !== me.id)
    .map((s) => ({
      schedule: s,
      member: staff.find((st) => st.id === s.staffId),
    }))
    .filter((x) => Boolean(x.member));

  const partyChecklist = checklists.filter((c) => c.partyId === nextParty?.id);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={typography.hero}>Olá, {me.fullName.split(' ')[0]}</Text>
      <Text style={styles.lead}>
        Sua próxima escala, tarefas do dia, restrições alimentares e colegas de equipe.
      </Text>

      {/* Próxima Escala */}
      {nextParty && mySchedule && (
        <Card style={{ marginTop: spacing.md, gap: 12 }}>
          <View style={styles.rowBetween}>
            <Badge label="Próxima Escala" tone="pink" />
            <Badge
              label={
                mySchedule.confirmation === 'confirmado'
                  ? 'Presença Confirmada'
                  : mySchedule.confirmation === 'substituicao_solicitada'
                  ? 'Substituição Avisada'
                  : 'Confirmar Presença'
              }
              tone={
                mySchedule.confirmation === 'confirmado'
                  ? 'mint'
                  : mySchedule.confirmation === 'substituicao_solicitada'
                  ? 'danger'
                  : 'butter'
              }
            />
          </View>

          <Text style={styles.partyTitle}>{nextParty.title}</Text>
          <Text style={styles.meta}>
            {nextParty.eventDate} • {nextParty.startTime} às {nextParty.endTime}
          </Text>
          <Text style={styles.meta}>{nextParty.address}</Text>
          <Text style={styles.taskHighlight}>
            Sua função ({mySchedule.assignedRole}): {mySchedule.taskSummary}
          </Text>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <PillButton
              label="Confirmar Presença"
              tone="mint"
              active={mySchedule.confirmation === 'confirmado'}
              onPress={() =>
                updateScheduleConfirmation(mySchedule.id, 'confirmado')
              }
              style={{ flex: 1 }}
            />
            <PillButton
              label="Avisar Substituição"
              tone="peach"
              active={mySchedule.confirmation === 'substituicao_solicitada'}
              onPress={() =>
                updateScheduleConfirmation(
                  mySchedule.id,
                  'substituicao_solicitada',
                  'Colaborador solicitou substituição pelo app.'
                )
              }
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      )}

      {/* Restrições Alimentares em Destaque */}
      {nextParty && (
        <>
          <SectionHeader
            title="Restrições Alimentares"
            subtitle="Atenção redobrada durante toda a festa"
          />
          <View style={styles.allergyBox}>
            <Badge label="Importante" tone="danger" />
            <Text style={styles.allergyText}>{nextParty.dietaryRestrictions}</Text>
          </View>
        </>
      )}

      {/* Checklist da Festa */}
      <SectionHeader
        title="Tarefas e Checklist da Festa"
        subtitle="Toque para concluir suas etapas"
      />
      <Card style={{ gap: 12 }}>
        {partyChecklist.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => toggleChecklistItem(item.id)}
            style={styles.checkRow}
          >
            <View style={[styles.checkbox, item.isDone && styles.checkboxDone]}>
              {item.isDone ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.checkTitle, item.isDone && styles.checkDone]}>
                {item.title}
              </Text>
              <Text style={styles.meta}>
                Etapa: {item.phase.replace('_', '-')} • {item.assignedRole}
              </Text>
            </View>
          </Pressable>
        ))}
      </Card>

      {/* Colegas no Dia */}
      <SectionHeader
        title="Colegas de Equipe no Dia"
        subtitle="Quem estará com você nesta festa"
      />
      <Card style={{ gap: 10 }}>
        {teammates.map(({ schedule, member }) =>
          member ? (
            <View key={schedule.id} style={styles.rowBetween}>
              <View>
                <Text style={styles.teammateName}>{member.fullName}</Text>
                <Text style={styles.meta}>{schedule.taskSummary}</Text>
              </View>
              <Badge label={schedule.assignedRole} tone={member.pastelTone} />
            </View>
          ) : null
        )}
      </Card>

      {/* Avisos */}
      <SectionHeader title="Avisos da Administração" />
      <View style={{ gap: 10 }}>
        {notices.map((n) => (
          <Card key={n.id} style={{ gap: 4 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.teammateName}>{n.title}</Text>
              <Text style={typography.caption}>{n.createdAt}</Text>
            </View>
            <Text style={styles.meta}>{n.body}</Text>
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
  partyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  taskHighlight: {
    fontSize: 13,
    color: colors.textPrimary,
    backgroundColor: colors.pastel.skyBg,
    padding: 10,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  allergyBox: {
    backgroundColor: colors.status.dangerBg,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 8,
  },
  allergyText: {
    fontSize: 13,
    color: colors.status.dangerText,
    lineHeight: 19,
    fontWeight: '500',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxDone: {
    backgroundColor: colors.pastel.mintBg,
    borderColor: colors.pastel.mintText,
  },
  checkmark: {
    color: colors.pastel.mintText,
    fontSize: 13,
    fontWeight: '700',
  },
  checkTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  checkDone: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  teammateName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
