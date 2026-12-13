import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, ProgressBar, SectionHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { colors, spacing, typography } from '../theme/tokens';

const formatCurrency = (value: number) =>
  `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`;

export const OwnerDashboardScreen: React.FC = () => {
  const {
    parties,
    checklists,
    assetConflicts,
    lowStockItems,
    expiringSoonItems,
    schedules,
  } = useApp();

  const totalRevenue = parties.reduce((acc, p) => acc + p.totalValue, 0);
  const totalPaid = parties.reduce((acc, p) => acc + p.paidValue, 0);
  const substitutionAlerts = schedules.filter(
    (s) => s.confirmation === 'substituicao_solicitada'
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={typography.hero}>Visão Geral</Text>
      <Text style={styles.lead}>
        Resumo estratégico financeiro, operacional e alertas do dia.
      </Text>

      {/* Resumo Financeiro e Operacional */}
      <View style={styles.kpiGrid}>
        <Card style={styles.kpiCard}>
          <Badge label="Receita Prevista" tone="mint" />
          <Text style={styles.kpiValue}>{formatCurrency(totalRevenue)}</Text>
          <Text style={styles.kpiSub}>
            Recebido: {formatCurrency(totalPaid)}
          </Text>
        </Card>

        <Card style={styles.kpiCard}>
          <Badge label="Festas Ativas" tone="pink" />
          <Text style={styles.kpiValue}>{parties.length}</Text>
          <Text style={styles.kpiSub}>2 no mesmo dia (19/12)</Text>
        </Card>
      </View>

      {/* Alertas Críticos */}
      <SectionHeader
        title="Alertas Operacionais"
        subtitle="Ações rápidas para evitar imprevistos"
      />
      <View style={styles.stack}>
        {assetConflicts.map((conflict) => (
          <Card key={`${conflict.assetId}-${conflict.eventDate}`} style={styles.alertCard}>
            <View style={styles.rowBetween}>
              <Badge label="Conflito de Acervo" tone="danger" />
              <Text style={typography.caption}>{conflict.eventDate}</Text>
            </View>
            <Text style={styles.alertTitle}>{conflict.assetName}</Text>
            <Text style={styles.alertBody}>
              Alocado {conflict.allocatedQuantity}x (disponível: {conflict.totalQuantity}) em:{' '}
              {conflict.partyTitles.join(' e ')}.
            </Text>
          </Card>
        ))}

        {lowStockItems.length > 0 && (
          <Card style={styles.alertCard}>
            <View style={styles.rowBetween}>
              <Badge label="Estoque Mínimo" tone="butter" />
              <Text style={typography.caption}>{lowStockItems.length} itens</Text>
            </View>
            <Text style={styles.alertTitle}>Reposição necessária na cozinha</Text>
            <Text style={styles.alertBody}>
              {lowStockItems
                .map((i) => `${i.name} (${i.currentStock} ${i.unit})`)
                .join(' • ')}
            </Text>
          </Card>
        )}

        {expiringSoonItems.length > 0 && (
          <Card style={styles.alertCard}>
            <View style={styles.rowBetween}>
              <Badge label="Validade Próxima" tone="peach" />
              <Text style={typography.caption}>{expiringSoonItems.length} itens</Text>
            </View>
            <Text style={styles.alertTitle}>Priorizar uso na produção</Text>
            <Text style={styles.alertBody}>
              {expiringSoonItems
                .map((i) => `${i.name} (vence ${i.expirationDate})`)
                .join(' • ')}
            </Text>
          </Card>
        )}

        {substitutionAlerts.length > 0 && (
          <Card style={styles.alertCard}>
            <View style={styles.rowBetween}>
              <Badge label="Substituição de Escala" tone="lavender" />
              <Text style={typography.caption}>{substitutionAlerts.length} aviso</Text>
            </View>
            <Text style={styles.alertTitle}>Pedido de cobertura na equipe</Text>
            <Text style={styles.alertBody}>
              {substitutionAlerts[0].substitutionNote}
            </Text>
          </Card>
        )}
      </View>

      {/* Próximas Festas */}
      <SectionHeader
        title="Próximas Festas"
        subtitle="Acompanhamento de status e checklist"
      />
      <View style={styles.stack}>
        {parties.map((party) => {
          const items = checklists.filter((c) => c.partyId === party.id);
          const doneCount = items.filter((c) => c.isDone).length;
          const progress = items.length > 0 ? doneCount / items.length : 0;

          return (
            <Card key={party.id}>
              <View style={styles.rowBetween}>
                <Text style={styles.partyTitle}>{party.title}</Text>
                <Badge
                  label={
                    party.paymentStatus === 'quitado'
                      ? 'Quitado'
                      : party.paymentStatus === 'sinal_pago'
                      ? 'Sinal pago'
                      : 'Pendente'
                  }
                  tone={
                    party.paymentStatus === 'quitado'
                      ? 'mint'
                      : party.paymentStatus === 'sinal_pago'
                      ? 'sky'
                      : 'butter'
                  }
                />
              </View>
              <Text style={styles.partyMeta}>
                {party.eventDate} • {party.startTime}–{party.endTime} • {party.theme}
              </Text>
              <Text style={styles.partyMeta}>
                {party.guestCount} convidados ({party.childrenCount} crianças) •{' '}
                {formatCurrency(party.totalValue)}
              </Text>

              {items.length > 0 && (
                <View style={{ marginTop: spacing.sm + 4 }}>
                  <View style={[styles.rowBetween, { marginBottom: 6 }]}>
                    <Text style={typography.caption}>Checklist do evento</Text>
                    <Text style={typography.caption}>
                      {doneCount}/{items.length}
                    </Text>
                  </View>
                  <ProgressBar progress={progress} tone="mint" />
                </View>
              )}
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  lead: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  kpiCard: {
    flex: 1,
    gap: 8,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 4,
  },
  kpiSub: {
    fontSize: 12,
    color: colors.textMuted,
  },
  stack: {
    gap: spacing.md,
  },
  alertCard: {
    gap: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 2,
  },
  alertBody: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  partyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  partyMeta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
});
