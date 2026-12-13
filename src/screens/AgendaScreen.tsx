import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, PillButton, SectionHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { colors, radius, spacing, typography } from '../theme/tokens';
import { ChecklistPhase } from '../types/domain';

const PHASE_LABELS: Record<ChecklistPhase, string> = {
  pre_festa: 'Pré-festa',
  durante: 'Durante o evento',
  pos_festa: 'Pós-festa',
};

export const AgendaScreen: React.FC = () => {
  const {
    parties,
    checklists,
    assets,
    allocations,
    assetConflicts,
    toggleChecklistItem,
    toggleAssetAllocation,
  } = useApp();

  const [selectedPartyId, setSelectedPartyId] = useState<string>(parties[0]?.id ?? '');
  const [selectedPhase, setSelectedPhase] = useState<ChecklistPhase>('pre_festa');

  const selectedParty = useMemo(
    () => parties.find((p) => p.id === selectedPartyId) ?? parties[0],
    [parties, selectedPartyId]
  );

  const phaseItems = useMemo(
    () =>
      checklists.filter(
        (c) => c.partyId === selectedParty?.id && c.phase === selectedPhase
      ),
    [checklists, selectedParty, selectedPhase]
  );

  const partyAllocations = useMemo(
    () => allocations.filter((a) => a.partyId === selectedParty?.id),
    [allocations, selectedParty]
  );

  if (!selectedParty) return null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={typography.hero}>Agenda de Festas</Text>
      <Text style={styles.lead}>
        Calendário, resumo operacional, checklist por etapa e controle de acervo.
      </Text>

      {/* Seletor de Data / Festa */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dateStrip}
      >
        {parties.map((party) => {
          const active = party.id === selectedParty.id;
          return (
            <Pressable
              key={party.id}
              onPress={() => setSelectedPartyId(party.id)}
              style={[styles.dateChip, active && styles.dateChipActive]}
            >
              <Text style={[styles.dateChipDay, active && styles.dateChipTextActive]}>
                {party.eventDate.slice(8, 10)}/{party.eventDate.slice(5, 7)}
              </Text>
              <Text style={[styles.dateChipTime, active && styles.dateChipTextActive]}>
                {party.startTime}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.dateChipName, active && styles.dateChipTextActive]}
              >
                {party.theme}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Resumo do Evento */}
      <SectionHeader title="Resumo do Evento" subtitle={selectedParty.packageName} />
      <Card style={styles.summaryCard}>
        <View style={styles.rowBetween}>
          <Text style={styles.eventTitle}>{selectedParty.title}</Text>
          <Badge label={selectedParty.theme} tone="pink" />
        </View>

        <View style={styles.infoGrid}>
          <InfoRow label="Horário" value={`${selectedParty.eventDate} • ${selectedParty.startTime} às ${selectedParty.endTime}`} />
          <InfoRow label="Endereço" value={selectedParty.address} />
          <InfoRow
            label="Responsável"
            value={`${selectedParty.guardianName} • ${selectedParty.guardianPhone}`}
          />
          <InfoRow
            label="Convidados"
            value={`${selectedParty.guestCount} total (${selectedParty.childrenCount} crianças)`}
          />
        </View>

        <View style={styles.allergyBox}>
          <Badge label="Restrições Alimentares" tone="danger" />
          <Text style={styles.allergyText}>{selectedParty.dietaryRestrictions}</Text>
        </View>

        <View style={styles.obsBox}>
          <Text style={typography.micro}>OBSERVAÇÕES</Text>
          <Text style={styles.obsText}>{selectedParty.observations}</Text>
        </View>
      </Card>

      {/* Checklist por Festa */}
      <SectionHeader
        title="Checklist da Festa"
        subtitle="Toque nos itens para marcar em tempo real"
      />
      <View style={styles.phaseTabs}>
        {(['pre_festa', 'durante', 'pos_festa'] as ChecklistPhase[]).map((phase) => (
          <PillButton
            key={phase}
            label={PHASE_LABELS[phase]}
            tone="lavender"
            active={selectedPhase === phase}
            onPress={() => setSelectedPhase(phase)}
            style={{ flex: 1 }}
          />
        ))}
      </View>

      <Card style={{ marginTop: spacing.md, gap: 12 }}>
        {phaseItems.length === 0 ? (
          <Text style={styles.emptyText}>
            Nenhum item cadastrado para esta etapa.
          </Text>
        ) : (
          phaseItems.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => toggleChecklistItem(item.id)}
              style={styles.checkRow}
            >
              <View style={[styles.checkbox, item.isDone && styles.checkboxDone]}>
                {item.isDone ? <Text style={styles.checkmark}>✓</Text> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.checkTitle, item.isDone && styles.checkTitleDone]}
                >
                  {item.title}
                </Text>
                <Text style={styles.checkMeta}>
                  Função: {item.assignedRole}
                  {item.completedBy ? ` • Feito por ${item.completedBy}` : ''}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </Card>

      {/* Controle de Estoque de Decoração e Brinquedos */}
      <SectionHeader
        title="Decoração e Brinquedos"
        subtitle="Prevenção automática de conflitos no mesmo dia"
      />
      <Card style={{ gap: 12 }}>
        {assets.map((asset) => {
          const isAllocatedHere = partyAllocations.some(
            (a) => a.assetId === asset.id
          );
          const conflict = assetConflicts.find(
            (c) => c.assetId === asset.id && c.eventDate === selectedParty.eventDate
          );

          return (
            <Pressable
              key={asset.id}
              onPress={() => toggleAssetAllocation(selectedParty.id, asset.id)}
              style={styles.assetRow}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.assetName}>{asset.name}</Text>
                <Text style={styles.assetMeta}>
                  Acervo total: {asset.totalQuantity} • Categoria: {asset.category}
                </Text>
                {conflict ? (
                  <Text style={styles.conflictText}>
                    Conflito em {conflict.eventDate}: {conflict.allocatedQuantity}/
                    {conflict.totalQuantity} reservados ({conflict.partyTitles.join(' & ')})
                  </Text>
                ) : null}
              </View>
              <Badge
                label={
                  conflict && isAllocatedHere
                    ? 'Conflito'
                    : isAllocatedHere
                    ? 'Alocado'
                    : 'Disponível'
                }
                tone={
                  conflict && isAllocatedHere
                    ? 'danger'
                    : isAllocatedHere
                    ? 'mint'
                    : 'neutral'
                }
              />
            </Pressable>
          );
        })}
      </Card>
    </ScrollView>
  );
};

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={{ gap: 2 }}>
    <Text style={typography.micro}>{label.toUpperCase()}</Text>
    <Text style={typography.body}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  lead: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: spacing.md,
  },
  dateStrip: {
    gap: 10,
    paddingVertical: 4,
  },
  dateChip: {
    width: 126,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    gap: 2,
  },
  dateChipActive: {
    backgroundColor: colors.pastel.pinkBg,
    borderColor: colors.pastel.pinkBg,
  },
  dateChipDay: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  dateChipTime: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  dateChipName: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
  },
  dateChipTextActive: {
    color: colors.pastel.pinkText,
  },
  summaryCard: {
    gap: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  eventTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  infoGrid: {
    gap: 10,
  },
  allergyBox: {
    backgroundColor: colors.status.dangerBg,
    borderRadius: radius.sm,
    padding: 12,
    gap: 6,
  },
  allergyText: {
    fontSize: 13,
    color: colors.status.dangerText,
    lineHeight: 19,
  },
  obsBox: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    gap: 4,
  },
  obsText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  phaseTabs: {
    flexDirection: 'row',
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: 12,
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
  checkTitleDone: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  checkMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  assetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  assetName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  assetMeta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  conflictText: {
    fontSize: 12,
    color: colors.status.dangerText,
    marginTop: 4,
    fontWeight: '500',
  },
});
