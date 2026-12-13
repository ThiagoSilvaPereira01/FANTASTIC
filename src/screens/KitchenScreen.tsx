import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge, Card, PillButton, SectionHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { colors, radius, spacing, typography } from '../theme/tokens';
import { KitchenMovementType } from '../types/domain';

const MOVEMENT_META: Record<
  KitchenMovementType,
  { label: string; tone: 'mint' | 'sky' | 'butter' | 'lavender' | 'danger' }
> = {
  entrada_insumo: { label: 'Entrada', tone: 'mint' },
  producao: { label: 'Produção', tone: 'lavender' },
  saida_salao: { label: 'Saída Salão', tone: 'sky' },
  sobra: { label: 'Sobra', tone: 'butter' },
  desperdicio: { label: 'Desperdício', tone: 'danger' },
};

export const KitchenScreen: React.FC = () => {
  const {
    kitchenItems,
    kitchenMovements,
    parties,
    lowStockItems,
    expiringSoonItems,
    addKitchenMovement,
  } = useApp();

  // Calculadora por nº de convidados
  const [adults, setAdults] = useState('45');
  const [children, setChildren] = useState('25');

  // Registro rápido de entradas, saídas, sobras e desperdício
  const [selectedItemId, setSelectedItemId] = useState(kitchenItems[0]?.id ?? '');
  const [movementType, setMovementType] = useState<KitchenMovementType>('saida_salao');
  const [quantity, setQuantity] = useState('50');
  const [batchLabel, setBatchLabel] = useState('Lote #2 → Salão A');

  const adultsNum = Math.max(0, parseInt(adults, 10) || 0);
  const childrenNum = Math.max(0, parseInt(children, 10) || 0);

  const estSalgados = adultsNum * 12 + childrenNum * 6;
  const estDoces = adultsNum * 6 + childrenNum * 5;
  const estBebidas = (adultsNum * 0.8 + childrenNum * 0.5).toFixed(1);
  const estDescartaveis = (adultsNum + childrenNum) * 2;

  const handleRegisterMovement = () => {
    const qty = parseFloat(quantity);
    if (!selectedItemId || isNaN(qty) || qty <= 0) return;

    addKitchenMovement({
      itemId: selectedItemId,
      partyId: parties[0]?.id,
      type: movementType,
      quantity: qty,
      batchLabel,
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={typography.hero}>Cozinha e Estoque</Text>
      <Text style={styles.lead}>
        Entradas, lotes para o salão em tempo real, validade, cálculo por convidados e sobras.
      </Text>

      {/* Registro Rápido em Tempo Real */}
      <SectionHeader
        title="Registrar Movimentação"
        subtitle="Entradas, lotes para o salão, sobras ou desperdício"
      />
      <Card style={{ gap: 12 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {(
            ['saida_salao', 'entrada_insumo', 'producao', 'sobra', 'desperdicio'] as KitchenMovementType[]
          ).map((type) => (
            <PillButton
              key={type}
              label={MOVEMENT_META[type].label}
              tone={MOVEMENT_META[type].tone}
              active={movementType === type}
              onPress={() => setMovementType(type)}
            />
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {kitchenItems.map((item) => (
            <PillButton
              key={item.id}
              label={item.name}
              tone="neutral"
              active={selectedItemId === item.id}
              onPress={() => setSelectedItemId(item.id)}
            />
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <View style={{ width: 96 }}>
            <Text style={typography.micro}>QTD</Text>
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={typography.micro}>LOTE / OBSERVAÇÃO</Text>
            <TextInput
              value={batchLabel}
              onChangeText={setBatchLabel}
              placeholder="Ex.: Lote #2 → Salão A"
              style={styles.input}
            />
          </View>
        </View>

        <PillButton
          label="Registrar em Tempo Real"
          tone="mint"
          onPress={handleRegisterMovement}
        />
      </Card>

      {/* Fluxo em Tempo Real */}
      <SectionHeader
        title="Entradas e Saídas (Tempo Real)"
        subtitle="Histórico de lotes da produção para o salão"
      />
      <Card style={{ gap: 12 }}>
        {kitchenMovements.map((mov) => {
          const meta = MOVEMENT_META[mov.type];
          return (
            <View key={mov.id} style={styles.movRow}>
              <View style={{ flex: 1 }}>
                <View style={styles.rowInline}>
                  <Badge label={meta.label} tone={meta.tone} />
                  <Text style={typography.caption}>{mov.timestamp}</Text>
                </View>
                <Text style={styles.movItem}>
                  {mov.itemName} — {mov.quantity} {mov.unit}
                </Text>
                <Text style={styles.movMeta}>
                  {mov.batchLabel} • {mov.recordedBy}
                </Text>
              </View>
            </View>
          );
        })}
      </Card>

      {/* Calculadora Automática por Convidados */}
      <SectionHeader
        title="Cálculo por Convidados"
        subtitle="Estimativa automática de insumos para compra e produção"
      />
      <Card style={{ gap: 14 }}>
        <View style={styles.inputRow}>
          <View style={{ flex: 1 }}>
            <Text style={typography.micro}>ADULTOS</Text>
            <TextInput
              value={adults}
              onChangeText={setAdults}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={typography.micro}>CRIANÇAS</Text>
            <TextInput
              value={children}
              onChangeText={setChildren}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.calcGrid}>
          <CalcTile label="Salgados" value={`${estSalgados} un`} tone="pink" />
          <CalcTile label="Doces" value={`${estDoces} un`} tone="lavender" />
          <CalcTile label="Bebidas" value={`${estBebidas} L`} tone="sky" />
          <CalcTile label="Descartáveis" value={`${estDescartaveis} kits`} tone="mint" />
        </View>
      </Card>

      {/* Estoque, Mínimo e Validade */}
      <SectionHeader
        title="Estoque e Validade"
        subtitle={`${lowStockItems.length} abaixo do mínimo • ${expiringSoonItems.length} vencendo`}
      />
      <Card style={{ gap: 12 }}>
        {kitchenItems.map((item) => {
          const isLow = item.currentStock <= item.minStock;
          const isExpiring = expiringSoonItems.some((e) => e.id === item.id);
          return (
            <View key={item.id} style={styles.stockRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.stockName}>{item.name}</Text>
                <Text style={styles.stockMeta}>
                  Atual: {item.currentStock} {item.unit} (mín: {item.minStock}) • Validade:{' '}
                  {item.expirationDate}
                </Text>
                <Text style={styles.stockSupplier}>Fornecedor: {item.supplierName}</Text>
              </View>
              <View style={{ gap: 4, alignItems: 'flex-end' }}>
                {isLow ? <Badge label="Estoque Baixo" tone="butter" /> : null}
                {isExpiring ? <Badge label="A Vencer" tone="danger" /> : null}
                {!isLow && !isExpiring ? <Badge label="OK" tone="mint" /> : null}
              </View>
            </View>
          );
        })}
      </Card>
    </ScrollView>
  );
};

const CalcTile: React.FC<{
  label: string;
  value: string;
  tone: 'pink' | 'lavender' | 'sky' | 'mint';
}> = ({ label, value, tone }) => (
  <View style={styles.calcTile}>
    <Badge label={label} tone={tone} />
    <Text style={styles.calcValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  lead: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 4,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    marginTop: 4,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  movRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 10,
  },
  rowInline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  movItem: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  movMeta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  calcGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  calcTile: {
    width: '47%',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 12,
    gap: 8,
  },
  calcValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 10,
  },
  stockName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  stockMeta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  stockSupplier: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
});
