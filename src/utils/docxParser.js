import mammoth from 'mammoth';

const QUESTION_START_RE = /^(?:Q\d+|Câu\s*\d+|\d+)[.:)]\s*(.*)$/i;
const OPTION_START_RE = /^([A-F])[.:)]\s*(.*)$/i;
const ANSWER_RE = /^(?:Answer|Ans|Đáp\s*án)\s*[:：]\s*(.*)$/i;
const EXPLANATION_RE = /^(?:Explanation|Giải\s*thích)\s*[:：]\s*(.*)$/i;

/**
 * Tách đáp án đúng từ chuỗi như "A", "A, C", "AC", "B."
 */
function parseCorrectAnswers(rawAnswer) {
  const cleaned = rawAnswer.trim().toUpperCase();
  const letters = cleaned.match(/[A-F]/g);
  if (!letters) return [];
  return [...new Set(letters)];
}

/**
 * Phân tích văn bản thuần trích xuất từ .docx thành danh sách câu hỏi JSON chuẩn.
 */
export function parseQuestionsFromText(rawText) {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd());

  const questions = [];
  let current = null;
  let activeField = null; // 'text' | 'option' | 'explanation'

  const pushCurrent = () => {
    if (!current) return;
    const text = current.textLines.join('\n').trim();
    const options = current.options.map(
      (opt) => `${opt.letter}. ${opt.lines.join('\n').trim()}`
    );
    const explanation = current.explanationLines.join('\n').trim();

    if (text || options.length > 0) {
      questions.push({
        id: questions.length + 1,
        text,
        options,
        correctAnswers: current.correctAnswers,
        explanation,
      });
    }
    current = null;
    activeField = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const qMatch = line.match(QUESTION_START_RE);
    // Chỉ coi là bắt đầu câu hỏi mới nếu dòng trước đã có options hoặc chưa có câu nào đang mở,
    // hoặc bắt đầu bằng Q<số> / Câu <số> rõ ràng.
    const isExplicitQ = /^(?:Q\d+|Câu\s*\d+)[.:)]/i.test(line);
    if (qMatch && (isExplicitQ || !current || current.options.length > 0)) {
      pushCurrent();
      current = {
        textLines: qMatch[1] ? [qMatch[1].trim()] : [],
        options: [],
        correctAnswers: [],
        explanationLines: [],
      };
      activeField = 'text';
      continue;
    }

    if (!current) continue;

    const ansMatch = line.match(ANSWER_RE);
    if (ansMatch) {
      current.correctAnswers = parseCorrectAnswers(ansMatch[1]);
      activeField = null;
      continue;
    }

    const expMatch = line.match(EXPLANATION_RE);
    if (expMatch) {
      if (expMatch[1]) current.explanationLines.push(expMatch[1].trim());
      activeField = 'explanation';
      continue;
    }

    const optMatch = line.match(OPTION_START_RE);
    if (optMatch) {
      current.options.push({
        letter: optMatch[1].toUpperCase(),
        lines: optMatch[2] ? [optMatch[2].trim()] : [],
      });
      activeField = 'option';
      continue;
    }

    // Dòng nối tiếp của trường đang mở
    if (activeField === 'text') {
      current.textLines.push(line);
    } else if (activeField === 'option' && current.options.length > 0) {
      current.options[current.options.length - 1].lines.push(line);
    } else if (activeField === 'explanation') {
      current.explanationLines.push(line);
    }
  }

  pushCurrent();

  const warnings = [];
  questions.forEach((q, idx) => {
    if (q.options.length < 2) {
      warnings.push(`Câu ${idx + 1}: có ít hơn 2 đáp án.`);
    }
    if (q.correctAnswers.length === 0) {
      warnings.push(`Câu ${idx + 1}: chưa nhận diện được đáp án đúng (Answer: ...).`);
    }
  });

  return { questions, warnings };
}

/**
 * Đọc file .docx (File object từ input) và chuyển thành mảng câu hỏi JSON.
 */
export async function parseDocxFile(file) {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return parseQuestionsFromText(result.value || '');
}
