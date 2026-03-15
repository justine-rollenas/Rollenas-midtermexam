import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type CdItem = {
  id: string;
  title: string;
  artist: string;
  totalCopies: number;
  availableCopies: number;
};

export type BorrowRecord = {
  id: string;
  cdId: string;
  cdTitle: string;
  cdArtist: string;
  borrowerName: string;
  borrowDate: string; // ISO string
  dueDate: string; // ISO string
  penaltyPerDay: number;
};

export type HistoryRecord = {
  id: string;
  cdId: string;
  cdTitle: string;
  cdArtist: string;
  borrowerName: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  penalty: number;
};

type CdState = {
  inventory: CdItem[];
  borrowed: BorrowRecord[];
  totalIncome: number;
  totalBorrowedAllTime: number;
  history: HistoryRecord[];
};

type CdContextValue = CdState & {
  isLoading: boolean;
  borrowCd: (cdId: string, borrowerName: string) => Promise<string | null>;
  returnCd: (borrowId: string, returnDate?: Date) => Promise<{ penalty: number }>;
  addCd: (title: string, artist: string, copies: number) => Promise<void>;
  deleteCd: (cdId: string) => Promise<void>;
};

const STORAGE_KEY = 'cd-library-state-v1';
const PENALTY_PER_DAY = 2; // PHP 2 per day

const initialInventory: CdItem[] = [
  { id: '1', title: 'Night Dancer', artist: 'Imase', totalCopies: 5, availableCopies: 5 },
  { id: '2', title: 'Limbo', artist: 'Keshi', totalCopies: 5, availableCopies: 5 },
  { id: '3', title: 'Shinagawa', artist: 'E-Wa', totalCopies: 5, availableCopies: 5 },
  { id: '4', title: 'Multo', artist: 'Cup of Joe', totalCopies: 5, availableCopies: 5 },
  { id: '5', title: 'Paraluman', artist: 'Adie', totalCopies: 5, availableCopies: 5 },
];

const defaultState: CdState = {
  inventory: initialInventory,
  borrowed: [],
  totalIncome: 0,
  totalBorrowedAllTime: 0,
  history: [],
};

const CdContext = createContext<CdContextValue | undefined>(undefined);

export const CdProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CdState>(defaultState);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<CdState>;
          // Merge with defaults so new fields like `history` are always defined.
          setState({
            ...defaultState,
            ...parsed,
            history: parsed.history ?? [],
          });
        }
      } catch (e) {
        // ignore; use defaults
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const persist = async (next: CdState) => {
    setState(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const borrowCd = async (cdId: string, borrowerName: string): Promise<string | null> => {
    const cd = state.inventory.find((c) => c.id === cdId);
    if (!cd) return 'CD not found';
    if (cd.availableCopies <= 0) return 'CD not available.';

    const now = new Date();
    const due = new Date(now);
    // 5-minute loan duration for easier testing
    due.setTime(now.getTime() + 5 * 60 * 1000);

    const updatedInventory = state.inventory.map((c) =>
      c.id === cdId ? { ...c, availableCopies: c.availableCopies - 1 } : c,
    );

    const record: BorrowRecord = {
      id: `${Date.now()}`,
      cdId: cd.id,
      cdTitle: cd.title,
      cdArtist: cd.artist,
      borrowerName,
      borrowDate: now.toISOString(),
      dueDate: due.toISOString(),
      penaltyPerDay: PENALTY_PER_DAY,
    };

    const historyEntry: HistoryRecord = {
      id: record.id,
      cdId: cd.id,
      cdTitle: cd.title,
      cdArtist: cd.artist,
      borrowerName,
      borrowDate: now.toISOString(),
      dueDate: due.toISOString(),
      penalty: 0,
    };

    const next: CdState = {
      ...state,
      inventory: updatedInventory,
      borrowed: [...state.borrowed, record],
      totalBorrowedAllTime: state.totalBorrowedAllTime + 1,
      history: [...state.history, historyEntry],
    };
    await persist(next);
    return null;
  };

  const returnCd = async (borrowId: string, returnDate?: Date) => {
    const record = state.borrowed.find((b) => b.id === borrowId);
    if (!record) {
      return { penalty: 0 };
    }

    const actualReturn = returnDate ?? new Date();
    const due = new Date(record.dueDate);
    const msPerDay = 24 * 60 * 60 * 1000;
    const daysOverdue = Math.max(
      0,
      Math.ceil((actualReturn.getTime() - due.getTime()) / msPerDay),
    );
    const penalty = daysOverdue * PENALTY_PER_DAY;

    const updatedInventory = state.inventory.map((c) =>
      c.id === record.cdId
        ? { ...c, availableCopies: c.availableCopies + 1 }
        : c,
    );

    const remainingBorrowed = state.borrowed.filter((b) => b.id !== borrowId);

    const updatedHistory = state.history.map((h) =>
      h.id === borrowId
        ? { ...h, returnDate: actualReturn.toISOString(), penalty }
        : h,
    );

    const next: CdState = {
      ...state,
      inventory: updatedInventory,
      borrowed: remainingBorrowed,
      totalIncome: state.totalIncome + penalty,
      history: updatedHistory,
    };

    await persist(next);
    return { penalty };
  };

  const addCd = async (title: string, artist: string, copies: number) => {
    const id = `${Date.now()}`;
    const newCd: CdItem = {
      id,
      title,
      artist,
      totalCopies: copies,
      availableCopies: copies,
    };
    const next: CdState = {
      ...state,
      inventory: [...state.inventory, newCd],
    };
    await persist(next);
  };

  const deleteCd = async (cdId: string) => {
    const next: CdState = {
      ...state,
      inventory: state.inventory.filter((c) => c.id !== cdId),
    };
    await persist(next);
  };

  return (
    <CdContext.Provider
      value={{
        ...state,
        isLoading,
        borrowCd,
        returnCd,
        addCd,
        deleteCd,
      }}
    >
      {children}
    </CdContext.Provider>
  );
};

export const useCdLibrary = () => {
  const ctx = useContext(CdContext);
  if (!ctx) {
    throw new Error('useCdLibrary must be used within CdProvider');
  }
  return ctx;
};

