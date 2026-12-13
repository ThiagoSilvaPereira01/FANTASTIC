import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { BrandHeader, PillButton } from './src/components/UI';
import { AppProvider, useApp } from './src/context/AppContext';
import { AgendaScreen } from './src/screens/AgendaScreen';
import { ClientsFinanceScreen } from './src/screens/ClientsFinanceScreen';
import { EmployeeHomeScreen } from './src/screens/EmployeeHomeScreen';
import { KitchenScreen } from './src/screens/KitchenScreen';
import { OwnerDashboardScreen } from './src/screens/OwnerDashboardScreen';
import { TeamScreen } from './src/screens/TeamScreen';
import { colors, radius, spacing } from './src/theme/tokens';

type OwnerTab = 'inicio' | 'agenda' | 'cozinha' | 'equipe' | 'clientes';
type EmployeeTab = 'hoje' | 'agenda' | 'cozinha';

const OWNER_TABS: { key: OwnerTab; label: string; dotColor: string }[] = [
  { key: 'inicio', label: 'Início', dotColor: colors.pastel.pinkText },
  { key: 'agenda', label: 'Agenda', dotColor: colors.pastel.lavenderText },
  { key: 'cozinha', label: 'Cozinha', dotColor: colors.pastel.butterText },
  { key: 'equipe', label: 'Equipe', dotColor: colors.pastel.skyText },
  { key: 'clientes', label: 'Clientes', dotColor: colors.pastel.mintText },
];

const EMPLOYEE_TABS: { key: EmployeeTab; label: string; dotColor: string }[] = [
  { key: 'hoje', label: 'Minha Escala', dotColor: colors.pastel.pinkText },
  { key: 'agenda', label: 'Festa', dotColor: colors.pastel.lavenderText },
  { key: 'cozinha', label: 'Cozinha', dotColor: colors.pastel.mintText },
];

const AppShell: React.FC = () => {
  const { accessMode, setAccessMode } = useApp();
  const [ownerTab, setOwnerTab] = useState<OwnerTab>('inicio');
  const [employeeTab, setEmployeeTab] = useState<EmployeeTab>('hoje');

  const isOwner = accessMode === 'dona';

  const renderContent = () => {
    if (isOwner) {
      switch (ownerTab) {
        case 'inicio':
          return <OwnerDashboardScreen />;
        case 'agenda':
          return <AgendaScreen />;
        case 'cozinha':
          return <KitchenScreen />;
        case 'equipe':
          return <TeamScreen />;
        case 'clientes':
          return <ClientsFinanceScreen />;
      }
    } else {
      switch (employeeTab) {
        case 'hoje':
          return <EmployeeHomeScreen />;
        case 'agenda':
          return <AgendaScreen />;
        case 'cozinha':
          return <KitchenScreen />;
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="dark" />

      <BrandHeader
        subtitle={
          isOwner ? 'Painel Administrativo (Donas)' : 'Painel do Funcionário'
        }
        rightSlot={
          <PillButton
            label={isOwner ? 'Ver Funcionário' : 'Ver Donas'}
            tone={isOwner ? 'lavender' : 'pink'}
            onPress={() => setAccessMode(isOwner ? 'funcionario' : 'dona')}
          />
        }
      />

      <View style={styles.body}>{renderContent()}</View>

      {/* Bottom Tab Bar Minimalista */}
      <View style={styles.tabBar}>
        {(isOwner ? OWNER_TABS : EMPLOYEE_TABS).map((tab) => {
          const active = isOwner
            ? ownerTab === tab.key
            : employeeTab === tab.key;

          return (
            <Pressable
              key={tab.key}
              onPress={() =>
                isOwner
                  ? setOwnerTab(tab.key as OwnerTab)
                  : setEmployeeTab(tab.key as EmployeeTab)
              }
              style={[styles.tabItem, active && styles.tabItemActive]}
            >
              <View
                style={[
                  styles.tabDot,
                  {
                    backgroundColor: active ? tab.dotColor : colors.borderStrong,
                  },
                ]}
              />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0,
  },
  body: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 8 : 12,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: radius.sm,
    gap: 4,
  },
  tabItemActive: {
    backgroundColor: colors.surfaceSubtle,
  },
  tabDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textMuted,
  },
  tabLabelActive: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
});
