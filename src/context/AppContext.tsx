import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  SEED_ALLOCATIONS,
  SEED_ASSETS,
  SEED_CHECKLISTS,
  SEED_CLIENTS,
  SEED_KITCHEN_ITEMS,
  SEED_KITCHEN_MOVEMENTS,
  SEED_NOTICES,
  SEED_PARTIES,
  SEED_RSVPS,
  SEED_SCHEDULES,
  SEED_STAFF,
} from '../data/seedData';
import {
  AccessMode,
  AssetAllocation,
  ChecklistItem,
  ClientProfile,
  InventoryAsset,
  KitchenItem,
  KitchenMovement,
  KitchenMovementType,
  ParentRsvp,
  PartyEvent,
  ScheduleConfirmation,
  StaffMember,
  StaffSchedule,
  TeamNotice,
} from '../types/domain';

export interface AssetConflict {
  assetId: string;
  assetName: string;
  eventDate: string;
  totalQuantity: number;
  allocatedQuantity: number;
  partyTitles: string[];
}

interface AppContextValue {
  accessMode: AccessMode;
  setAccessMode: (mode: AccessMode) => void;
  currentEmployeeId: string;
  setCurrentEmployeeId: (id: string) => void;

  staff: StaffMember[];
  clients: ClientProfile[];
  parties: PartyEvent[];
  checklists: ChecklistItem[];
  assets: InventoryAsset[];
  allocations: AssetAllocation[];
  kitchenItems: KitchenItem[];
  kitchenMovements: KitchenMovement[];
  schedules: StaffSchedule[];
  notices: TeamNotice[];
  rsvps: ParentRsvp[];

  assetConflicts: AssetConflict[];
  lowStockItems: KitchenItem[];
  expiringSoonItems: KitchenItem[];

  toggleChecklistItem: (itemId: string) => void;
  addKitchenMovement: (input: {
    itemId: string;
    partyId?: string;
    type: KitchenMovementType;
    quantity: number;
    batchLabel: string;
    notes?: string;
  }) => void;
  updateScheduleConfirmation: (
    scheduleId: string,
    status: ScheduleConfirmation,
    substitutionNote?: string
  ) => void;
  addParentRsvp: (input: {
    partyId: string;
    guestName: string;
    adults: number;
    children: number;
    allergies: string;
  }) => void;
  toggleAssetAllocation: (partyId: string, assetId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const REFERENCE_TODAY = new Date('2026-12-12T12:00:00');

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accessMode, setAccessMode] = useState<AccessMode>('dona');
  const [currentEmployeeId, setCurrentEmployeeId] = useState<string>('st-1');

  const [staff] = useState<StaffMember[]>(SEED_STAFF);
  const [clients] = useState<ClientProfile[]>(SEED_CLIENTS);
  const [parties, setParties] = useState<PartyEvent[]>(SEED_PARTIES);
  const [checklists, setChecklists] = useState<ChecklistItem[]>(SEED_CHECKLISTS);
  const [assets] = useState<InventoryAsset[]>(SEED_ASSETS);
  const [allocations, setAllocations] = useState<AssetAllocation[]>(SEED_ALLOCATIONS);
  const [kitchenItems, setKitchenItems] = useState<KitchenItem[]>(SEED_KITCHEN_ITEMS);
  const [kitchenMovements, setKitchenMovements] =
    useState<KitchenMovement[]>(SEED_KITCHEN_MOVEMENTS);
  const [schedules, setSchedules] = useState<StaffSchedule[]>(SEED_SCHEDULES);
  const [notices] = useState<TeamNotice[]>(SEED_NOTICES);
  const [rsvps, setRsvps] = useState<ParentRsvp[]>(SEED_RSVPS);

  // Detecta conflitos de alocação de decoração e brinquedos no mesmo dia
  const assetConflicts = useMemo<AssetConflict[]>(() => {
    const conflicts: AssetConflict[] = [];
    const grouped = new Map<string, { assetId: string; date: string; qty: number; partyTitles: string[] }>();

    allocations.forEach((alloc) => {
      const party = parties.find((p) => p.id === alloc.partyId);
      if (!party || party.status === 'cancelada') return;

      const key = `${alloc.assetId}__${party.eventDate}`;
      const existing = grouped.get(key) ?? {
        assetId: alloc.assetId,
        date: party.eventDate,
        qty: 0,
        partyTitles: [],
      };
      existing.qty += alloc.quantity;
      existing.partyTitles.push(party.title);
      grouped.set(key, existing);
    });

    grouped.forEach((entry) => {
      const asset = assets.find((a) => a.id === entry.assetId);
      if (asset && entry.qty > asset.totalQuantity) {
        conflicts.push({
          assetId: asset.id,
          assetName: asset.name,
          eventDate: entry.date,
          totalQuantity: asset.totalQuantity,
          allocatedQuantity: entry.qty,
          partyTitles: entry.partyTitles,
        });
      }
    });

    return conflicts;
  }, [allocations, assets, parties]);

  const lowStockItems = useMemo(
    () => kitchenItems.filter((item) => item.currentStock <= item.minStock),
    [kitchenItems]
  );

  const expiringSoonItems = useMemo(
    () =>
      kitchenItems.filter((item) => {
        const exp = new Date(`${item.expirationDate}T12:00:00`);
        const diffDays = Math.ceil((exp.getTime() - REFERENCE_TODAY.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays <= 5;
      }),
    [kitchenItems]
  );

  const toggleChecklistItem = (itemId: string) => {
    const actor =
      accessMode === 'dona'
        ? 'Administração'
        : staff.find((s) => s.id === currentEmployeeId)?.fullName ?? 'Equipe';

    setChecklists((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              isDone: !item.isDone,
              completedBy: !item.isDone ? actor : undefined,
            }
          : item
      )
    );
  };

  const addKitchenMovement: AppContextValue['addKitchenMovement'] = ({
    itemId,
    partyId,
    type,
    quantity,
    batchLabel,
    notes,
  }) => {
    const item = kitchenItems.find((i) => i.id === itemId);
    if (!item || quantity <= 0) return;

    const party = partyId ? parties.find((p) => p.id === partyId) : undefined;
    const actor =
      accessMode === 'dona'
        ? 'Administração'
        : staff.find((s) => s.id === currentEmployeeId)?.fullName ?? 'Cozinha';

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const movement: KitchenMovement = {
      id: `km-${Date.now()}`,
      itemId: item.id,
      itemName: item.name,
      partyId: party?.id,
      partyTitle: party?.title,
      type,
      quantity,
      unit: item.unit,
      batchLabel: batchLabel.trim() || 'Registro rápido',
      recordedBy: actor,
      timestamp: `${hh}:${mm}`,
      notes,
    };

    setKitchenMovements((prev) => [movement, ...prev]);

    setKitchenItems((prev) =>
      prev.map((k) => {
        if (k.id !== itemId) return k;
        const delta = type === 'entrada_insumo' || type === 'sobra' ? quantity : -quantity;
        return {
          ...k,
          currentStock: Math.max(0, k.currentStock + delta),
        };
      })
    );
  };

  const updateScheduleConfirmation: AppContextValue['updateScheduleConfirmation'] = (
    scheduleId,
    status,
    substitutionNote
  ) => {
    setSchedules((prev) =>
      prev.map((sc) =>
        sc.id === scheduleId
          ? {
              ...sc,
              confirmation: status,
              substitutionNote: substitutionNote ?? sc.substitutionNote,
            }
          : sc
      )
    );
  };

  const addParentRsvp: AppContextValue['addParentRsvp'] = ({
    partyId,
    guestName,
    adults,
    children,
    allergies,
  }) => {
    if (!guestName.trim()) return;

    const newRsvp: ParentRsvp = {
      id: `rsvp-${Date.now()}`,
      partyId,
      guestName: guestName.trim(),
      adults,
      children,
      allergies: allergies.trim() || 'Nenhuma informada',
      confirmedAt: 'Agora',
    };

    setRsvps((prev) => [newRsvp, ...prev]);

    // Sincroniza restrição alimentar direto no resumo da festa
    if (allergies.trim()) {
      setParties((prev) =>
        prev.map((p) =>
          p.id === partyId
            ? {
                ...p,
                dietaryRestrictions: `${p.dietaryRestrictions} | [Portal] ${guestName.trim()}: ${allergies.trim()}`,
              }
            : p
        )
      );
    }
  };

  const toggleAssetAllocation = (partyId: string, assetId: string) => {
    setAllocations((prev) => {
      const exists = prev.find((a) => a.partyId === partyId && a.assetId === assetId);
      if (exists) {
        return prev.filter((a) => a.id !== exists.id);
      }
      return [
        ...prev,
        {
          id: `al-${Date.now()}`,
          partyId,
          assetId,
          quantity: 1,
        },
      ];
    });
  };

  return (
    <AppContext.Provider
      value={{
        accessMode,
        setAccessMode,
        currentEmployeeId,
        setCurrentEmployeeId,
        staff,
        clients,
        parties,
        checklists,
        assets,
        allocations,
        kitchenItems,
        kitchenMovements,
        schedules,
        notices,
        rsvps,
        assetConflicts,
        lowStockItems,
        expiringSoonItems,
        toggleChecklistItem,
        addKitchenMovement,
        updateScheduleConfirmation,
        addParentRsvp,
        toggleAssetAllocation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}
