import { create } from 'zustand';
import { useAuthStore } from './authStore';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface DataState {
  weeklyPrograms: any[];
  feelingsEntries: any[];
  riskProtections: any[];
  irrelevantDecisions: any[];
  negativeConsequences: any[];
  thoughtReconstructions: any[];
  familyRecords: any[];
  assessments: any[];
  trustedPeople: any[];
  futureGoals: any[];
  motivationalStories: any[];
  selfChecks: any[];
  cravings: any[];
  userProgress: any;
  stats: any;
  isLoading: boolean;
  
  fetchWeeklyPrograms: () => Promise<void>;
  createWeeklyProgram: (data: any) => Promise<void>;
  deleteWeeklyProgram: (id: string) => Promise<void>;
  updateObjectiveStatus: (programId: string, objectiveType: string, completed: boolean) => Promise<void>;
  
  fetchFeelingsEntries: () => Promise<void>;
  createFeelingsEntry: (data: any) => Promise<void>;
  deleteFeelingsEntry: (id: string) => Promise<void>;
  
  fetchRiskProtections: () => Promise<void>;
  createRiskProtection: (data: any) => Promise<void>;
  deleteRiskProtection: (id: string) => Promise<void>;
  
  fetchIrrelevantDecisions: () => Promise<void>;
  createIrrelevantDecision: (data: any) => Promise<void>;
  deleteIrrelevantDecision: (id: string) => Promise<void>;
  
  fetchNegativeConsequences: () => Promise<void>;
  createNegativeConsequence: (data: any) => Promise<void>;
  deleteNegativeConsequence: (id: string) => Promise<void>;
  
  fetchThoughtReconstructions: () => Promise<void>;
  createThoughtReconstruction: (data: any) => Promise<void>;
  deleteThoughtReconstruction: (id: string) => Promise<void>;
  
  fetchFamilyRecords: () => Promise<void>;
  createFamilyRecord: (data: any) => Promise<void>;
  deleteFamilyRecord: (id: string) => Promise<void>;
  
  fetchTrustedPeople: () => Promise<void>;
  createTrustedPerson: (data: any) => Promise<void>;
  deleteTrustedPerson: (id: string) => Promise<void>;
  
  fetchFutureGoals: () => Promise<void>;
  createFutureGoal: (data: any) => Promise<void>;
  toggleGoalAchieved: (id: string) => Promise<void>;
  deleteFutureGoal: (id: string) => Promise<void>;
  
  fetchMotivationalStories: () => Promise<void>;
  
  fetchSelfChecks: () => Promise<void>;
  createSelfCheck: (data: any) => Promise<void>;
  getLatestSelfCheck: () => Promise<any>;
  
  fetchCravings: () => Promise<void>;
  createCraving: (data: any) => Promise<void>;
  deleteCraving: (id: string) => Promise<void>;
  
  fetchUserProgress: () => Promise<void>;
  refreshUserProgress: () => Promise<void>;
  
  fetchAssessments: () => Promise<void>;
  createAssessment: (data: any) => Promise<any>;
  
  fetchStats: () => Promise<void>;
}

const getHeaders = () => {
  const token = useAuthStore.getState().token;
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

export const useDataStore = create<DataState>((set, get) => ({
  weeklyPrograms: [],
  feelingsEntries: [],
  riskProtections: [],
  irrelevantDecisions: [],
  negativeConsequences: [],
  thoughtReconstructions: [],
  familyRecords: [],
  assessments: [],
  trustedPeople: [],
  futureGoals: [],
  motivationalStories: [],
  selfChecks: [],
  cravings: [],
  userProgress: null,
  stats: null,
  isLoading: false,

  // Weekly Programs
  fetchWeeklyPrograms: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/weekly-programs`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ weeklyPrograms: data });
      }
    } catch (error) {
      console.error('Error fetching weekly programs:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createWeeklyProgram: async (data: any) => {
    const response = await fetch(`${API_URL}/api/weekly-programs`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear programa');
    await get().fetchWeeklyPrograms();
    await get().refreshUserProgress();
  },

  deleteWeeklyProgram: async (id: string) => {
    await fetch(`${API_URL}/api/weekly-programs/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchWeeklyPrograms();
  },

  updateObjectiveStatus: async (programId: string, objectiveType: string, completed: boolean) => {
    const response = await fetch(`${API_URL}/api/weekly-programs/${programId}/objective`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ objective_type: objectiveType, completed }),
    });
    if (!response.ok) throw new Error('Error al actualizar objetivo');
    await get().fetchWeeklyPrograms();
    await get().refreshUserProgress();
  },

  // Feelings Entries
  fetchFeelingsEntries: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/feelings`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ feelingsEntries: data });
      }
    } catch (error) {
      console.error('Error fetching feelings:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createFeelingsEntry: async (data: any) => {
    const response = await fetch(`${API_URL}/api/feelings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear entrada');
    await get().fetchFeelingsEntries();
    await get().refreshUserProgress();
  },

  deleteFeelingsEntry: async (id: string) => {
    await fetch(`${API_URL}/api/feelings/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchFeelingsEntries();
  },

  // Risk & Protection
  fetchRiskProtections: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/risk-protection`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ riskProtections: data });
      }
    } catch (error) {
      console.error('Error fetching risk protections:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createRiskProtection: async (data: any) => {
    const response = await fetch(`${API_URL}/api/risk-protection`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear entrada');
    await get().fetchRiskProtections();
    await get().refreshUserProgress();
  },

  deleteRiskProtection: async (id: string) => {
    await fetch(`${API_URL}/api/risk-protection/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchRiskProtections();
  },

  // Irrelevant Decisions
  fetchIrrelevantDecisions: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/irrelevant-decisions`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ irrelevantDecisions: data });
      }
    } catch (error) {
      console.error('Error fetching decisions:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createIrrelevantDecision: async (data: any) => {
    const response = await fetch(`${API_URL}/api/irrelevant-decisions`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear entrada');
    await get().fetchIrrelevantDecisions();
  },

  deleteIrrelevantDecision: async (id: string) => {
    await fetch(`${API_URL}/api/irrelevant-decisions/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchIrrelevantDecisions();
  },

  // Negative Consequences
  fetchNegativeConsequences: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/negative-consequences`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ negativeConsequences: data });
      }
    } catch (error) {
      console.error('Error fetching consequences:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createNegativeConsequence: async (data: any) => {
    const response = await fetch(`${API_URL}/api/negative-consequences`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear entrada');
    await get().fetchNegativeConsequences();
  },

  deleteNegativeConsequence: async (id: string) => {
    await fetch(`${API_URL}/api/negative-consequences/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchNegativeConsequences();
  },

  // Thought Reconstructions
  fetchThoughtReconstructions: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/thought-reconstructions`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ thoughtReconstructions: data });
      }
    } catch (error) {
      console.error('Error fetching thought reconstructions:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createThoughtReconstruction: async (data: any) => {
    const response = await fetch(`${API_URL}/api/thought-reconstructions`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear entrada');
    await get().fetchThoughtReconstructions();
  },

  deleteThoughtReconstruction: async (id: string) => {
    await fetch(`${API_URL}/api/thought-reconstructions/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchThoughtReconstructions();
  },

  // Family Records
  fetchFamilyRecords: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/family-records`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ familyRecords: data });
      }
    } catch (error) {
      console.error('Error fetching family records:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createFamilyRecord: async (data: any) => {
    const response = await fetch(`${API_URL}/api/family-records`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear entrada');
    await get().fetchFamilyRecords();
  },

  deleteFamilyRecord: async (id: string) => {
    await fetch(`${API_URL}/api/family-records/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchFamilyRecords();
  },

  // Trusted People
  fetchTrustedPeople: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/trusted-people`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ trustedPeople: data });
      }
    } catch (error) {
      console.error('Error fetching trusted people:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createTrustedPerson: async (data: any) => {
    const response = await fetch(`${API_URL}/api/trusted-people`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Error al crear entrada');
    }
    await get().fetchTrustedPeople();
    await get().refreshUserProgress();
  },

  deleteTrustedPerson: async (id: string) => {
    await fetch(`${API_URL}/api/trusted-people/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchTrustedPeople();
    await get().refreshUserProgress();
  },

  // Future Goals
  fetchFutureGoals: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/future-goals`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ futureGoals: data });
      }
    } catch (error) {
      console.error('Error fetching future goals:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createFutureGoal: async (data: any) => {
    const response = await fetch(`${API_URL}/api/future-goals`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear meta');
    await get().fetchFutureGoals();
  },

  toggleGoalAchieved: async (id: string) => {
    await fetch(`${API_URL}/api/future-goals/${id}/achieve`, {
      method: 'PUT',
      headers: getHeaders(),
    });
    await get().fetchFutureGoals();
  },

  deleteFutureGoal: async (id: string) => {
    await fetch(`${API_URL}/api/future-goals/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchFutureGoals();
  },

  // Motivational Stories
  fetchMotivationalStories: async () => {
    try {
      const response = await fetch(`${API_URL}/api/motivational-stories`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ motivationalStories: data });
      }
    } catch (error) {
      console.error('Error fetching stories:', error);
    }
  },

  // User Progress
  fetchUserProgress: async () => {
    try {
      const response = await fetch(`${API_URL}/api/progress`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ userProgress: data });
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
    }
  },

  refreshUserProgress: async () => {
    try {
      const response = await fetch(`${API_URL}/api/progress/refresh`, {
        method: 'POST',
        headers: getHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        set({ userProgress: data });
      }
    } catch (error) {
      console.error('Error refreshing progress:', error);
    }
  },

  // Assessments
  fetchAssessments: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/assessments`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ assessments: data });
      }
    } catch (error) {
      console.error('Error fetching assessments:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createAssessment: async (data: any) => {
    const response = await fetch(`${API_URL}/api/assessments`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear evaluación');
    const result = await response.json();
    await get().fetchAssessments();
    return result;
  },

  // Stats
  fetchStats: async () => {
    try {
      const response = await fetch(`${API_URL}/api/stats`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ stats: data });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  },

  // Self Checks
  fetchSelfChecks: async () => {
    try {
      const response = await fetch(`${API_URL}/api/self-checks`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ selfChecks: data });
      }
    } catch (error) {
      console.error('Error fetching self checks:', error);
    }
  },

  createSelfCheck: async (data: any) => {
    const response = await fetch(`${API_URL}/api/self-checks`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al guardar cuestionario');
    await get().fetchSelfChecks();
  },

  getLatestSelfCheck: async () => {
    try {
      const response = await fetch(`${API_URL}/api/self-checks/latest`, { headers: getHeaders() });
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Error fetching latest self check:', error);
    }
    return null;
  },

  // Cravings
  fetchCravings: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_URL}/api/cravings`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        set({ cravings: data });
      }
    } catch (error) {
      console.error('Error fetching cravings:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  createCraving: async (data: any) => {
    const response = await fetch(`${API_URL}/api/cravings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Error al crear registro');
    await get().fetchCravings();
  },

  deleteCraving: async (id: string) => {
    await fetch(`${API_URL}/api/cravings/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await get().fetchCravings();
  },
}));
