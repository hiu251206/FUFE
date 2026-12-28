/**
 * Kiểm tra mảng đáp án người dùng chọn có khớp hoàn toàn với đáp án đúng hay không.
 */
export function isAnswerCorrect(userAnswers = [], correctAnswers = []) {
  if (userAnswers.length !== correctAnswers.length) return false;
  return userAnswers.every((ans) => correctAnswers.includes(ans));
}

/**
 * Đếm số câu trả lời đúng trong một bài thi.
 */
export function countCorrectAnswers(questions, userAnswersMap) {
  let correctCount = 0;
  questions.forEach((q, index) => {
    const userAns = userAnswersMap[index] || [];
    const correctAns = q.correctAnswers || [];
    if (isAnswerCorrect(userAns, correctAns)) {
      correctCount++;
    }
  });
  return correctCount;
}

/**
 * Xáo trộn mảng câu hỏi (Fisher-Yates) và lấy tối đa `limit` câu.
 */
export function pickRandomQuestions(questions, limit) {
  const copy = [...questions];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, limit);
}

/**
 * Lấy ký tự đáp án (A, B, C, ...) từ chuỗi option hoặc vị trí index.
 */
export function getOptionLetter(optionText, index) {
  const match = optionText?.match(/^([A-Z])\./);
  return match ? match[1] : String.fromCharCode(65 + index);
}

/**
 * Chuẩn hóa dữ liệu câu hỏi từ JSON (hỗ trợ cả camelCase lẫn PascalCase từ C#).
 */
export function normalizeQuestion(q) {
  return {
    id: q.id ?? q.Id,
    text: q.text ?? q.Text ?? '',
    options: q.options ?? q.Options ?? [],
    correctAnswers: q.correctAnswers ?? q.CorrectAnswers ?? [],
    explanation: q.explanation ?? q.Explanation ?? '',
  };
}

/**
 * Tổng hợp kết quả bài thi: số câu đúng, danh sách ID câu sai và câu đúng.
 */
export function summarizeExamSubmission(questions, userAnswersMap) {
  let correctCount = 0;
  const wrongIds = [];
  const resolvedIds = [];

  questions.forEach((q, index) => {
    const userAns = userAnswersMap[index] || [];
    const correctAns = q.correctAnswers || [];
    const qId = q._id || q.id;

    if (isAnswerCorrect(userAns, correctAns)) {
      correctCount++;
      if (q.isWrong && qId) resolvedIds.push(qId);
    } else if (userAns.length > 0 && qId) {
      wrongIds.push(qId);
    }
  });

  return { correctCount, wrongIds, resolvedIds };
}

/**
 * Lấy mã môn ngắn từ tên môn nếu chưa có trường code riêng.
 */
export function getSubjectCode(name = '') {
  const codeMatch = name.match(/^([A-Z0-9]+c?):/i);
  if (codeMatch) return codeMatch[1].toUpperCase();
  if (name.toLowerCase().includes('software testing')) return 'SWT';
  return name.split(' ')[0].toUpperCase();
}

/**
 * Định dạng hiển thị môn học theo mẫu "MÃ MÔN: TÊN MÔN".
 */
export function formatSubjectLabel(subject) {
  if (!subject) return '';
  const code = subject.code || getSubjectCode(subject.name);
  const rawName = (subject.name || '').trim();
  const prefixRegex = new RegExp(`^${code}\\s*:\\s*`, 'i');
  const cleanName = rawName.replace(prefixRegex, '').trim() || rawName;
  return `${code}: ${cleanName}`;
}
