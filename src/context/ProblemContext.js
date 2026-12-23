/**
 * Problem state management using useReducer + AsyncStorage persistence.
 * Includes safeguards against corrupted storage payloads and rapid duplicate
 * problem submissions (e.g., double-tapping "Solve Problem").
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SAMPLE_PROBLEMS } from '../utils/sampleProblems';
import { formatMathExpression, identifyTopic, classifyDifficulty } from '../utils/mathUtils';

const PROBLEMS_STORAGE_KEY = '@mathlens/problems_v1';
const DUPLICATE_WINDOW_MS = 10000;

const ProblemContext = createContext(null);

const initialState = {
  problems: [],
  isLoading: true,
  storageError: '',
};

function problemReducer(state, action) {
  switch (action.type) {
    case 'LOAD_PROBLEMS':
      return {
        ...state,
        problems: Array.isArray(action.payload) ? action.payload : [],
        isLoading: false,
        storageError: action.error || '',
      };

    case 'ADD_PROBLEM': {
      const incoming = action.payload;
      if (!incoming || !incoming.question) return state;

      // Deduplicate rapid repeated submissions of the same expression
      const incomingNorm = formatMathExpression(incoming.question).toLowerCase();
      const now = Date.now();
      const existingRecent = state.problems.find((p) => {
        if (!p) return false;
        const pNorm = formatMathExpression(p.question || '').toLowerCase();
        const age = now - new Date(p.createdAt || 0).getTime();
        return p.id === incoming.id || (pNorm === incomingNorm && age >= 0 && age < DUPLICATE_WINDOW_MS);
      });
      if (existingRecent) {
        return state;
      }

      return {
        ...state,
        problems: [incoming, ...state.problems],
        storageError: '',
      };
    }

    case 'UPDATE_PROBLEM': {
      const updated = action.payload;
      return {
        ...state,
        problems: state.problems.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)),
      };
    }

    case 'UPDATE_STATUS': {
      const { id, status, userAnswer } = action.payload;
      const completed = status === 'solved';
      return {
        ...state,
        problems: state.problems.map((p) =>
          p.id === id
            ? {
                ...p,
                status,
                completed,
                userAnswer: userAnswer !== undefined ? userAnswer : p.userAnswer,
              }
            : p
        ),
      };
    }

    case 'RECORD_PRACTICE': {
      const { id, question, correct } = action.payload;
      return {
        ...state,
        problems: state.problems.map((p) =>
          p.id === id
            ? {
                ...p,
                practiceAttempts: [
                  ...(Array.isArray(p.practiceAttempts) ? p.practiceAttempts : []),
                  { question, correct: Boolean(correct), attemptedAt: new Date().toISOString() },
                ],
              }
            : p
        ),
      };
    }

    case 'DELETE_PROBLEM':
      return {
        ...state,
        problems: state.problems.filter((p) => p.id !== action.payload),
      };

    case 'RESET_PROBLEMS':
      return {
        ...state,
        problems: action.payload || [],
        storageError: '',
      };

    case 'SET_STORAGE_ERROR':
      return {
        ...state,
        storageError: action.payload || '',
      };

    default:
      return state;
  }
}

export function ProblemProvider({ children }) {
  const [state, dispatch] = useReducer(problemReducer, initialState);
  const lastSubmissionRef = useRef({ key: '', timestamp: 0 });
  const hasHydratedRef = useRef(false);
  const problemsRef = useRef(state.problems);
  problemsRef.current = state.problems;

  const loadFromStorage = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(PROBLEMS_STORAGE_KEY);
      if (!raw) {
        dispatch({ type: 'LOAD_PROBLEMS', payload: SAMPLE_PROBLEMS });
        hasHydratedRef.current = true;
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        dispatch({ type: 'LOAD_PROBLEMS', payload: parsed });
      } else {
        dispatch({
          type: 'LOAD_PROBLEMS',
          payload: SAMPLE_PROBLEMS,
          error: 'Saved problem history was unreadable and has been reset to samples.',
        });
      }
    } catch (err) {
      console.warn('MathLens problem load error:', err);
      dispatch({
        type: 'LOAD_PROBLEMS',
        payload: SAMPLE_PROBLEMS,
        error: 'Could not read saved problems from storage.',
      });
    } finally {
      hasHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  // Persist changes back to AsyncStorage after initial hydration completes
  useEffect(() => {
    if (!hasHydratedRef.current || state.isLoading) return;
    (async () => {
      try {
        await AsyncStorage.setItem(PROBLEMS_STORAGE_KEY, JSON.stringify(state.problems));
      } catch (err) {
        console.warn('MathLens problem save error:', err);
        dispatch({
          type: 'SET_STORAGE_ERROR',
          payload: 'Could not save latest changes to device storage.',
        });
      }
    })();
  }, [state.problems, state.isLoading]);

  const addProblem = useCallback((problemInput) => {
    const cleanQuestion = formatMathExpression(problemInput.question || '');
    const key = cleanQuestion.toLowerCase();
    const now = Date.now();

    // Prevent rapid double-submit races before reducer state flushes, and
    // return the existing saved record so callers can still navigate to it.
    const recentDuplicate = (problemsRef.current || []).find((p) => {
      if (!p) return false;
      const pNorm = formatMathExpression(p.question || '').toLowerCase();
      const age = now - new Date(p.createdAt || 0).getTime();
      return pNorm === key && age >= 0 && age < DUPLICATE_WINDOW_MS;
    });
    if (
      recentDuplicate ||
      (lastSubmissionRef.current.key === key &&
        now - lastSubmissionRef.current.timestamp < 3000)
    ) {
      return { added: false, problem: recentDuplicate || null, reason: 'duplicate' };
    }
    lastSubmissionRef.current = { key, timestamp: now };

    const problem = {
      id: problemInput.id || `prob-${now}-${Math.random().toString(36).slice(2, 6)}`,
      question: cleanQuestion,
      topic: problemInput.topic || identifyTopic(cleanQuestion),
      difficulty: problemInput.difficulty || classifyDifficulty(cleanQuestion),
      solutionSteps: Array.isArray(problemInput.solutionSteps) ? problemInput.solutionSteps : [],
      finalAnswer: String(problemInput.finalAnswer ?? ''),
      hints: Array.isArray(problemInput.hints) ? problemInput.hints : [],
      imageUri: problemInput.imageUri || null,
      createdAt: problemInput.createdAt || new Date().toISOString(),
      completed: Boolean(problemInput.completed),
      status: problemInput.status || (problemInput.completed ? 'solved' : 'pending'),
      userAnswer: problemInput.userAnswer || '',
      practiceAttempts: Array.isArray(problemInput.practiceAttempts)
        ? problemInput.practiceAttempts
        : [],
    };

    dispatch({ type: 'ADD_PROBLEM', payload: problem });
    return { added: true, problem };
  }, []);

  const updateProblem = useCallback((problem) => {
    dispatch({ type: 'UPDATE_PROBLEM', payload: problem });
  }, []);

  const updateProblemStatus = useCallback((id, status, userAnswer) => {
    dispatch({ type: 'UPDATE_STATUS', payload: { id, status, userAnswer } });
  }, []);

  const recordPracticeAttempt = useCallback((id, question, correct) => {
    dispatch({ type: 'RECORD_PRACTICE', payload: { id, question, correct } });
  }, []);

  const deleteProblem = useCallback((id) => {
    dispatch({ type: 'DELETE_PROBLEM', payload: id });
  }, []);

  const clearAllProblems = useCallback(() => {
    dispatch({ type: 'RESET_PROBLEMS', payload: [] });
  }, []);

  const restoreSampleProblems = useCallback(() => {
    dispatch({ type: 'RESET_PROBLEMS', payload: SAMPLE_PROBLEMS });
  }, []);

  const value = useMemo(
    () => ({
      problems: state.problems,
      isLoading: state.isLoading,
      storageError: state.storageError,
      refreshProblems: loadFromStorage,
      addProblem,
      updateProblem,
      updateProblemStatus,
      recordPracticeAttempt,
      deleteProblem,
      clearAllProblems,
      restoreSampleProblems,
    }),
    [
      state.problems,
      state.isLoading,
      state.storageError,
      loadFromStorage,
      addProblem,
      updateProblem,
      updateProblemStatus,
      recordPracticeAttempt,
      deleteProblem,
      clearAllProblems,
      restoreSampleProblems,
    ]
  );

  return <ProblemContext.Provider value={value}>{children}</ProblemContext.Provider>;
}

export function useProblems() {
  const ctx = useContext(ProblemContext);
  if (!ctx) {
    throw new Error('useProblems must be used inside a ProblemProvider.');
  }
  return ctx;
}
