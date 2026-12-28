import { createContext, useContext, useState, useCallback } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { anyApi } from 'convex/server';
import {
  SUBJECT_SEED_LIST,
  FALLBACK_SUBJECTS,
  FALLBACK_QUESTIONS_BY_SLUG,
} from '../constants/subjects';

const SubjectContext = createContext();

export function useSubject() {
  return useContext(SubjectContext);
}

const LOCAL_HISTORY_KEY = 'fufe-exam-history';
const LOCAL_FLAGS_KEY = 'fufe-question-flags';

function readLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function SubjectProviderFallback({ children }) {
  const [subjects, setSubjects] = useState(FALLBACK_SUBJECTS);
  const [questionsBySubject, setQuestionsBySubject] = useState(FALLBACK_QUESTIONS_BY_SLUG);
  const [selectedSubjectId, setSelectedSubjectId] = useState(FALLBACK_SUBJECTS[0]._id);
  const [questionFlags, setQuestionFlags] = useState(() => readLocalJson(LOCAL_FLAGS_KEY, {}));
  const [examHistory, setExamHistory] = useState(() => readLocalJson(LOCAL_HISTORY_KEY, []));

  const activeSubjectId = subjects.some((s) => s._id === selectedSubjectId)
    ? selectedSubjectId
    : subjects[0]?._id || null;

  const rawQuestions = activeSubjectId ? questionsBySubject[activeSubjectId] || [] : [];
  const questions = rawQuestions.map((q) => {
    const key = `${activeSubjectId}:${q._id || q.id}`;
    const flags = questionFlags[key] || {};
    return {
      ...q,
      isBookmarked: !!flags.isBookmarked,
      isWrong: !!flags.isWrong,
    };
  });

  const createSubject = useCallback(
    async (name, code = '', examQuestionCount = 60, examDurationMinutes = 60) => {
      const trimmed = name.trim();
      if (!trimmed) throw new Error('Tên môn học không được để trống.');
      const trimmedCode = code.trim().toUpperCase();
      const qCount = Math.max(1, Math.floor(Number(examQuestionCount) || 60));
      const dMins = Math.max(1, Math.floor(Number(examDurationMinutes) || qCount));
      const id = `local-${Date.now()}`;
      setSubjects((prev) => [
        ...prev,
        {
          _id: id,
          slug: id,
          name: trimmed,
          ...(trimmedCode ? { code: trimmedCode } : {}),
          order: prev.length + 1,
          examQuestionCount: qCount,
          examDurationMinutes: dMins,
        },
      ]);
      setQuestionsBySubject((prev) => ({ ...prev, [id]: [] }));
      setSelectedSubjectId(id);
      return id;
    },
    []
  );

  const importSubjectWithQuestions = useCallback(
    async ({
      name,
      code = '',
      examQuestionCount = 60,
      examDurationMinutes = 60,
      questions: newQuestions = [],
    }) => {
      const trimmed = name.trim();
      if (!trimmed) throw new Error('Tên môn học không được để trống.');
      const trimmedCode = code.trim().toUpperCase();
      const qCount = Math.max(1, Math.floor(Number(examQuestionCount) || 60));
      const dMins = Math.max(1, Math.floor(Number(examDurationMinutes) || qCount));
      const id = `local-${Date.now()}`;
      setSubjects((prev) => [
        ...prev,
        {
          _id: id,
          slug: id,
          name: trimmed,
          ...(trimmedCode ? { code: trimmedCode } : {}),
          order: prev.length + 1,
          examQuestionCount: qCount,
          examDurationMinutes: dMins,
        },
      ]);
      setQuestionsBySubject((prev) => ({
        ...prev,
        [id]: newQuestions.map((q, idx) => ({
          _id: `q-${Date.now()}-${idx}`,
          id: q.id ?? idx + 1,
          text: q.text,
          options: q.options,
          correctAnswers: q.correctAnswers,
          explanation: q.explanation ?? '',
        })),
      }));
      setSelectedSubjectId(id);
      return id;
    },
    []
  );

  const updateSubject = useCallback(
    async (id, name, code = '', examQuestionCount = 60, examDurationMinutes = 60) => {
      const trimmed = name.trim();
      if (!trimmed) throw new Error('Tên môn học không được để trống.');
      const trimmedCode = code.trim().toUpperCase();
      const qCount = Math.max(1, Math.floor(Number(examQuestionCount) || 60));
      const dMins = Math.max(1, Math.floor(Number(examDurationMinutes) || qCount));
      setSubjects((prev) =>
        prev.map((s) =>
          s._id === id
            ? {
                ...s,
                name: trimmed,
                code: trimmedCode || undefined,
                examQuestionCount: qCount,
                examDurationMinutes: dMins,
              }
            : s
        )
      );
    },
    []
  );

  const deleteSubject = useCallback(async (id) => {
    setSubjects((prev) => prev.filter((s) => s._id !== id));
    setQuestionsBySubject((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const createQuestion = useCallback(async (subjectId, data) => {
    setQuestionsBySubject((prev) => {
      const list = prev[subjectId] || [];
      const maxId = list.reduce((max, q) => Math.max(max, q.id || 0), 0);
      const newQ = {
        _id: `q-${Date.now()}`,
        id: maxId + 1,
        text: data.text.trim(),
        options: data.options,
        correctAnswers: data.correctAnswers,
        explanation: data.explanation?.trim() ?? '',
      };
      return { ...prev, [subjectId]: [...list, newQ] };
    });
  }, []);

  const updateQuestion = useCallback(async (questionIdOrKey, data) => {
    setQuestionsBySubject((prev) => {
      const next = {};
      for (const [subId, list] of Object.entries(prev)) {
        next[subId] = list.map((q) =>
          (q._id || q.id) === questionIdOrKey
            ? {
                ...q,
                text: data.text.trim(),
                options: data.options,
                correctAnswers: data.correctAnswers,
                explanation: data.explanation?.trim() ?? '',
              }
            : q
        );
      }
      return next;
    });
  }, []);

  const deleteQuestion = useCallback(async (questionIdOrKey) => {
    setQuestionsBySubject((prev) => {
      const next = {};
      for (const [subId, list] of Object.entries(prev)) {
        next[subId] = list.filter((q) => (q._id || q.id) !== questionIdOrKey);
      }
      return next;
    });
  }, []);

  const toggleBookmark = useCallback(
    async (questionIdOrKey) => {
      const key = `${activeSubjectId}:${questionIdOrKey}`;
      setQuestionFlags((prev) => {
        const cur = prev[key] || {};
        const next = { ...prev, [key]: { ...cur, isBookmarked: !cur.isBookmarked } };
        localStorage.setItem(LOCAL_FLAGS_KEY, JSON.stringify(next));
        return next;
      });
    },
    [activeSubjectId]
  );

  const updateWrongQuestions = useCallback(
    async (wrongIds = [], resolvedIds = []) => {
      if (wrongIds.length === 0 && resolvedIds.length === 0) return;
      setQuestionFlags((prev) => {
        const next = { ...prev };
        for (const qId of wrongIds) {
          const key = `${activeSubjectId}:${qId}`;
          next[key] = { ...(next[key] || {}), isWrong: true };
        }
        for (const qId of resolvedIds) {
          const key = `${activeSubjectId}:${qId}`;
          next[key] = { ...(next[key] || {}), isWrong: false };
        }
        localStorage.setItem(LOCAL_FLAGS_KEY, JSON.stringify(next));
        return next;
      });
    },
    [activeSubjectId]
  );

  const recordExamResult = useCallback(
    async ({ mode, correctCount, totalCount, durationSeconds }) => {
      const subject = subjects.find((s) => s._id === activeSubjectId);
      const entry = {
        _id: `hist-${Date.now()}`,
        subjectId: activeSubjectId,
        subjectName: subject?.name || 'Môn học',
        mode,
        correctCount,
        totalCount,
        durationSeconds,
        createdAt: Date.now(),
      };
      setExamHistory((prev) => {
        const next = [entry, ...prev].slice(0, 200);
        localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(next));
        return next;
      });
    },
    [subjects, activeSubjectId]
  );

  const clearExamHistory = useCallback(async () => {
    setExamHistory([]);
    localStorage.removeItem(LOCAL_HISTORY_KEY);
  }, []);

  const subjectsWithCount = subjects.map((s) => ({
    ...s,
    questionCount: (questionsBySubject[s._id] || []).length,
  }));

  return (
    <SubjectContext.Provider
      value={{
        subjects: subjectsWithCount,
        selectedSubjectId: activeSubjectId,
        setSelectedSubjectId,
        questions,
        loading: false,
        isConvexConnected: false,
        needsSeed: false,
        seeding: false,
        seedDatabase: async () => {},
        createSubject,
        importSubjectWithQuestions,
        updateSubject,
        deleteSubject,
        createQuestion,
        updateQuestion,
        deleteQuestion,
        toggleBookmark,
        updateWrongQuestions,
        examHistory,
        recordExamResult,
        clearExamHistory,
      }}
    >
      {children}
    </SubjectContext.Provider>
  );
}

export function SubjectProviderConvex({ children }) {
  const convexSubjects = useQuery(anyApi.subjects.list);
  const convexHistory = useQuery(anyApi.examHistory.list);

  const upsertSubject = useMutation(anyApi.seed.upsertSubject);
  const seedQuestionsForSubject = useMutation(anyApi.seed.seedQuestionsForSubject);

  const createSubjectMut = useMutation(anyApi.subjects.create);
  const updateSubjectMut = useMutation(anyApi.subjects.update);
  const deleteSubjectMut = useMutation(anyApi.subjects.remove);

  const createQuestionMut = useMutation(anyApi.questions.create);
  const updateQuestionMut = useMutation(anyApi.questions.update);
  const deleteQuestionMut = useMutation(anyApi.questions.remove);
  const toggleBookmarkMut = useMutation(anyApi.questions.toggleBookmark);
  const updateWrongStatusMut = useMutation(anyApi.questions.updateWrongStatus);

  const recordHistoryMut = useMutation(anyApi.examHistory.record);
  const clearHistoryMut = useMutation(anyApi.examHistory.clearAll);

  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const hasConvexSubjects = Array.isArray(convexSubjects) && convexSubjects.length > 0;
  const subjects = hasConvexSubjects ? convexSubjects : FALLBACK_SUBJECTS;

  const activeSubjectId = subjects.some((s) => s._id === selectedSubjectId)
    ? selectedSubjectId
    : subjects[0]?._id || null;

  const activeConvexSubjectId = hasConvexSubjects ? activeSubjectId : null;
  const convexQuestions = useQuery(
    anyApi.questions.listBySubject,
    activeConvexSubjectId ? { subjectId: activeConvexSubjectId } : 'skip'
  );

  const loading =
    convexSubjects === undefined ||
    (hasConvexSubjects && activeConvexSubjectId && convexQuestions === undefined);

  const fallbackSlug =
    FALLBACK_SUBJECTS.find((s) => s._id === activeSubjectId)?.slug ||
    FALLBACK_SUBJECTS[0].slug;

  const questions = hasConvexSubjects
    ? convexQuestions || []
    : FALLBACK_QUESTIONS_BY_SLUG[fallbackSlug] || [];

  const seedDatabase = useCallback(async () => {
    setSeeding(true);
    try {
      for (const item of SUBJECT_SEED_LIST) {
        const subjectId = await upsertSubject({
          slug: item.slug,
          name: item.name,
          order: item.order,
          examQuestionCount: item.examQuestionCount,
          examDurationMinutes: item.examDurationMinutes,
        });
        await seedQuestionsForSubject({
          subjectId,
          questions: item.questions.map((q) => ({
            id: q.id,
            text: q.text,
            options: q.options,
            correctAnswers: q.correctAnswers,
            explanation: q.explanation ?? '',
          })),
        });
      }
    } finally {
      setSeeding(false);
    }
  }, [upsertSubject, seedQuestionsForSubject]);

  const createSubject = useCallback(
    async (name, code = '', examQuestionCount = 60, examDurationMinutes = 60) => {
      const trimmedCode = code.trim().toUpperCase();
      const qCount = Math.max(1, Math.floor(Number(examQuestionCount) || 60));
      const dMins = Math.max(1, Math.floor(Number(examDurationMinutes) || qCount));
      const newId = await createSubjectMut({
        name,
        ...(trimmedCode ? { code: trimmedCode } : {}),
        examQuestionCount: qCount,
        examDurationMinutes: dMins,
      });
      setSelectedSubjectId(newId);
      return newId;
    },
    [createSubjectMut]
  );

  const importSubjectWithQuestions = useCallback(
    async ({
      name,
      code = '',
      examQuestionCount = 60,
      examDurationMinutes = 60,
      questions: newQuestions = [],
    }) => {
      const trimmedCode = code.trim().toUpperCase();
      const qCount = Math.max(1, Math.floor(Number(examQuestionCount) || 60));
      const dMins = Math.max(1, Math.floor(Number(examDurationMinutes) || qCount));
      const newId = await createSubjectMut({
        name,
        ...(trimmedCode ? { code: trimmedCode } : {}),
        examQuestionCount: qCount,
        examDurationMinutes: dMins,
      });
      if (newQuestions.length > 0) {
        await seedQuestionsForSubject({
          subjectId: newId,
          questions: newQuestions.map((q, idx) => ({
            id: q.id ?? idx + 1,
            text: q.text,
            options: q.options,
            correctAnswers: q.correctAnswers,
            explanation: q.explanation ?? '',
          })),
        });
      }
      setSelectedSubjectId(newId);
      return newId;
    },
    [createSubjectMut, seedQuestionsForSubject]
  );

  const updateSubject = useCallback(
    async (id, name, code = '', examQuestionCount = 60, examDurationMinutes = 60) => {
      const trimmedCode = code.trim().toUpperCase();
      const qCount = Math.max(1, Math.floor(Number(examQuestionCount) || 60));
      const dMins = Math.max(1, Math.floor(Number(examDurationMinutes) || qCount));
      return await updateSubjectMut({
        id,
        name,
        code: trimmedCode,
        examQuestionCount: qCount,
        examDurationMinutes: dMins,
      });
    },
    [updateSubjectMut]
  );

  const deleteSubject = useCallback(
    async (id) => {
      return await deleteSubjectMut({ id });
    },
    [deleteSubjectMut]
  );

  const createQuestion = useCallback(
    async (subjectId, data) => {
      return await createQuestionMut({
        subjectId,
        text: data.text,
        options: data.options,
        correctAnswers: data.correctAnswers,
        explanation: data.explanation ?? '',
      });
    },
    [createQuestionMut]
  );

  const updateQuestion = useCallback(
    async (questionId, data) => {
      return await updateQuestionMut({
        questionId,
        text: data.text,
        options: data.options,
        correctAnswers: data.correctAnswers,
        explanation: data.explanation ?? '',
      });
    },
    [updateQuestionMut]
  );

  const deleteQuestion = useCallback(
    async (questionId) => {
      return await deleteQuestionMut({ questionId });
    },
    [deleteQuestionMut]
  );

  const toggleBookmark = useCallback(
    async (questionId) => {
      if (!hasConvexSubjects) return;
      return await toggleBookmarkMut({ questionId });
    },
    [hasConvexSubjects, toggleBookmarkMut]
  );

  const updateWrongQuestions = useCallback(
    async (wrongIds = [], resolvedIds = []) => {
      if (!hasConvexSubjects) return;
      if (wrongIds.length === 0 && resolvedIds.length === 0) return;
      return await updateWrongStatusMut({ wrongIds, resolvedIds });
    },
    [hasConvexSubjects, updateWrongStatusMut]
  );

  const recordExamResult = useCallback(
    async ({ mode, correctCount, totalCount, durationSeconds }) => {
      if (!hasConvexSubjects || !activeSubjectId) return;
      const subject = subjects.find((s) => s._id === activeSubjectId);
      return await recordHistoryMut({
        subjectId: activeSubjectId,
        subjectName: subject?.name || 'Môn học',
        mode,
        correctCount,
        totalCount,
        durationSeconds,
      });
    },
    [hasConvexSubjects, activeSubjectId, subjects, recordHistoryMut]
  );

  const clearExamHistory = useCallback(async () => {
    return await clearHistoryMut({});
  }, [clearHistoryMut]);

  const needsSeed =
    Array.isArray(convexSubjects) &&
    (convexSubjects.length < SUBJECT_SEED_LIST.length ||
      (!loading && hasConvexSubjects && Array.isArray(convexQuestions) && convexQuestions.length === 0));

  return (
    <SubjectContext.Provider
      value={{
        subjects,
        selectedSubjectId: activeSubjectId,
        setSelectedSubjectId,
        questions,
        loading,
        isConvexConnected: true,
        needsSeed,
        seeding,
        seedDatabase,
        createSubject,
        importSubjectWithQuestions,
        updateSubject,
        deleteSubject,
        createQuestion,
        updateQuestion,
        deleteQuestion,
        toggleBookmark,
        updateWrongQuestions,
        examHistory: convexHistory || [],
        recordExamResult,
        clearExamHistory,
      }}
    >
      {children}
    </SubjectContext.Provider>
  );
}
