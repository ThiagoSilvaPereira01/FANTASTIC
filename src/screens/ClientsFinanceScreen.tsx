import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge, Card, PillButton, SectionHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { colors, radius, spacing, typography } from '../theme/tokens';

const formatCurrency = (value: number) =>
  `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`;

export const ClientsFinanceScreen: React.FC = () => {
  const { clients, parties, rsvps, addParentRsvp } = useApp();
  const [showPortalPreview, setShowPortalPreview] = useState(false);

  // Campos do Portal dos Pais (Preview interativo)
  const previewParty = parties[0];
  const [guestName, setGuestName] = useState('');
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('1');
  const [allergies, setAllergies] = useState('');

  const handleSubmitRsvp = () => {
    if (!previewParty || !guestName.trim()) return;
    addParentRsvp({
      partyId: previewParty.id,
      guestName,
      adults: Math.max(1, parseInt(adults, 10) || 1),
      children: Math.max(0, parseInt(children, 10) || 0),
      allergies,
    });
    setGuestName('');
    setAllergies('');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.rowBetween}>
        <View style={{ flex: 1 }}>
          <Text style={typography.hero}>Clientes e Financeiro</Text>
          <Text style={styles.lead}>
            Fichas, histórico, orçamentos, pagamentos e Portal dos Pais.
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
        <PillButton
          label="Fichas & Orçamentos"
          tone="pink"
          active={!showPortalPreview}
          onPress={() => setShowPortalPreview(false)}
          style={{ flex: 1 }}
        />
        <PillButton
          label="Portal dos Pais (Link)"
          tone="lavender"
          active={showPortalPreview}
          onPress={() => setShowPortalPreview(true)}
          style={{ flex: 1 }}
        />
      </View>

      {!showPortalPreview ? (
        <>
          <SectionHeader
            title="Fichas de Clientes e Contratos"
            subtitle="Histórico de festas, valores e status de pagamento"
          />
          <View style={{ gap: spacing.md }}>
            {clients.map((client) => {
              const clientParties = parties.filter((p) => p.clientId === client.id);
              return (
                <Card key={client.id} style={{ gap: 10 }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.clientName}>{client.fullName}</Text>
                      <Text style={styles.clientContact}>
                        {client.phone} • {client.email}
                      </Text>
                    </View>
                    <Badge
                      label={`${clientParties.length} festa(s)`}
                      tone="sky"
                    />
                  </View>

                  <Text style={styles.notesText}>{client.notes}</Text>

                  {clientParties.map((party) => (
                    <View key={party.id} style={styles.partySubCard}>
                      <View style={styles.rowBetween}>
                        <Text style={styles.partySubTitle}>{party.title}</Text>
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
                      <Text style={styles.partySubMeta}>
                        {party.packageName} • {party.eventDate}
                      </Text>
                      <Text style={styles.partySubMeta}>
                        Valor: {formatCurrency(party.totalValue)} • Pago:{' '}
                        {formatCurrency(party.paidValue)}
                      </Text>
                      <Text style={styles.portalLink}>Link pais: {party.portalCode}</Text>
                    </View>
                  ))}
                </Card>
              );
            })}
          </View>
        </>
      ) : (
        previewParty && (
          <>
            <SectionHeader
              title="Prévia — Portal dos Pais"
              subtitle={`Link exclusivo: ${previewParty.portalCode}`}
            />
            <Card style={{ gap: 12 }}>
              <Badge label={previewParty.theme} tone="pink" />
              <Text style={styles.clientName}>{previewParty.title}</Text>
              <Text style={styles.notesText}>
                {previewParty.packageName} • {previewParty.eventDate} das{' '}
                {previewParty.startTime} às {previewParty.endTime}
              </Text>
              <Text style={styles.notesText}>{previewParty.address}</Text>
            </Card>

            <SectionHeader
              title="Confirmar Convidados e Alergias"
              subtitle="As alergias enviadas atualizam automaticamente o resumo da festa"
            />
            <Card style={{ gap: 12 }}>
              <View>
                <Text style={typography.micro}>NOME DA FAMÍLIA / CONVIDADO</Text>
                <TextInput
                  value={guestName}
                  onChangeText={setGuestName}
                  placeholder="Ex.: Família Almeida"
                  style={styles.input}
                />
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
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

              <View>
                <Text style={typography.micro}>ALERGIAS OU RESTRIÇÕES ALIMENTARES</Text>
                <TextInput
                  value={allergies}
                  onChangeText={setAllergies}
                  placeholder="Ex.: Intolerância à lactose (Pedro, 5 anos)"
                  style={styles.input}
                />
              </View>

              <PillButton
                label="Enviar Confirmação"
                tone="mint"
                onPress={handleSubmitRsvp}
              />
            </Card>

            <SectionHeader
              title="Confirmações Recebidas"
              subtitle={`${rsvps.filter((r) => r.partyId === previewParty.id).length} famílias confirmadas`}
            />
            <Card style={{ gap: 10 }}>
              {rsvps
                .filter((r) => r.partyId === previewParty.id)
                .map((r) => (
                  <View key={r.id} style={styles.rsvpRow}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.partySubTitle}>{r.guestName}</Text>
                      <Text style={typography.caption}>
                        {r.adults} ad. / {r.children} cri.
                      </Text>
                    </View>
                    <Text style={styles.notesText}>Alergias: {r.allergies}</Text>
                  </View>
                ))}
            </Card>
          </>
        )
      )}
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
  clientName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  clientContact: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  notesText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  partySubCard: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    gap: 4,
  },
  partySubTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  partySubMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  portalLink: {
    fontSize: 12,
    color: colors.pastel.lavenderText,
    fontWeight: '600',
    marginTop: 2,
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
  rsvpRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 10,
    gap: 4,
  },
});
