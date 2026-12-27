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

export function SubjectProviderFallback({ children }) {
  const [subjects, setSubjects] = useState(FALLBACK_SUBJECTS);
  const [questionsBySubject, setQuestionsBySubject] = useState(FALLBACK_QUESTIONS_BY_SLUG);
  const [selectedSubjectId, setSelectedSubjectId] = useState(FALLBACK_SUBJECTS[0]._id);

  const activeSubjectId = subjects.some((s) => s._id === selectedSubjectId)
    ? selectedSubjectId
    : subjects[0]?._id || null;

  const questions = activeSubjectId ? questionsBySubject[activeSubjectId] || [] : [];

  const createSubject = useCallback(async (name, code = '') => {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Tên môn học không được để trống.');
    const trimmedCode = code.trim().toUpperCase();
    const id = `local-${Date.now()}`;
    setSubjects((prev) => [
      ...prev,
      {
        _id: id,
        slug: id,
        name: trimmed,
        ...(trimmedCode ? { code: trimmedCode } : {}),
        order: prev.length + 1,
      },
    ]);
    setQuestionsBySubject((prev) => ({ ...prev, [id]: [] }));
    setSelectedSubjectId(id);
    return id;
  }, []);

  const updateSubject = useCallback(async (id, name, code = '') => {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Tên môn học không được để trống.');
    const trimmedCode = code.trim().toUpperCase();
    setSubjects((prev) =>
      prev.map((s) =>
        s._id === id ? { ...s, name: trimmed, code: trimmedCode || undefined } : s
      )
    );
  }, []);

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

  return (
    <SubjectContext.Provider
      value={{
        subjects,
        selectedSubjectId: activeSubjectId,
        setSelectedSubjectId,
        questions,
        loading: false,
        isConvexConnected: false,
        needsSeed: false,
        seeding: false,
        seedDatabase: async () => {},
        createSubject,
        updateSubject,
        deleteSubject,
        createQuestion,
        updateQuestion,
        deleteQuestion,
      }}
    >
      {children}
    </SubjectContext.Provider>
  );
}

export function SubjectProviderConvex({ children }) {
  const convexSubjects = useQuery(anyApi.subjects.list);
  const upsertSubject = useMutation(anyApi.seed.upsertSubject);
  const seedQuestionsForSubject = useMutation(anyApi.seed.seedQuestionsForSubject);

  const createSubjectMut = useMutation(anyApi.subjects.create);
  const updateSubjectMut = useMutation(anyApi.subjects.update);
  const deleteSubjectMut = useMutation(anyApi.subjects.remove);

  const createQuestionMut = useMutation(anyApi.questions.create);
  const updateQuestionMut = useMutation(anyApi.questions.update);
  const deleteQuestionMut = useMutation(anyApi.questions.remove);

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
    async (name, code = '') => {
      const trimmedCode = code.trim().toUpperCase();
      const newId = await createSubjectMut({
        name,
        ...(trimmedCode ? { code: trimmedCode } : {}),
      });
      setSelectedSubjectId(newId);
      return newId;
    },
    [createSubjectMut]
  );

  const updateSubject = useCallback(
    async (id, name, code = '') => {
      const trimmedCode = code.trim().toUpperCase();
      return await updateSubjectMut({
        id,
        name,
        code: trimmedCode,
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
        updateSubject,
        deleteSubject,
        createQuestion,
        updateQuestion,
        deleteQuestion,
      }}
    >
      {children}
    </SubjectContext.Provider>
  );
}
