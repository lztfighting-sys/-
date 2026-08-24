import { Question, QuestionType } from '../types';

/**
 * Intelligent text parser for Chinese examination questions
 * Parses single choice, multiple choice, and true/false questions
 */
export function parseRawQuestionText(rawText: string, defaultCategory: string = '综合安全知识'): Question[] {
  if (!rawText || !rawText.trim()) return [];

  const questions: Question[] = [];
  const lines = rawText.split(/\r?\n/);
  
  let currentBlock: string[] = [];
  let currentSectionType: QuestionType | null = null;

  const flushBlock = (linesBlock: string[]) => {
    if (linesBlock.length === 0) return;
    const text = linesBlock.join('\n').trim();
    if (!text) return;

    const parsed = parseSingleQuestionBlock(text, currentSectionType, defaultCategory);
    if (parsed) {
      questions.push(parsed);
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) continue;

    // Detect section headers
    if (line.includes('一、单项选择题') || line.includes('一、单选题') || line.includes('单项选择题')) {
      flushBlock(currentBlock);
      currentBlock = [];
      currentSectionType = 'single';
      continue;
    }
    if (line.includes('二、多项选择题') || line.includes('二、多选题') || line.includes('多项选择题')) {
      flushBlock(currentBlock);
      currentBlock = [];
      currentSectionType = 'multiple';
      continue;
    }
    if (line.includes('三、判断题') || line.includes('判断题')) {
      flushBlock(currentBlock);
      currentBlock = [];
      currentSectionType = 'judge';
      continue;
    }

    // Check if line starts a new question, e.g., "1.", "1、", "(1)", "1024."
    const isNewQuestionStart = /^(?:[（(]?\d+[)）]?[\.、\s]|\d+[\.、\s])/i.test(line);

    if (isNewQuestionStart && currentBlock.length > 0) {
      flushBlock(currentBlock);
      currentBlock = [line];
    } else {
      currentBlock.push(line);
    }
  }

  flushBlock(currentBlock);

  // Assign clean sequential IDs
  return questions.map((q, idx) => ({
    ...q,
    id: q.id || `q_${Date.now()}_${idx + 1}`
  }));
}

function parseSingleQuestionBlock(
  block: string, 
  sectionHint: QuestionType | null, 
  defaultCategory: string
): Question | null {
  // Extract correct answer
  // Matches: 正确答案：C or 正确答案: ABD or 【答案】A or 答案: B
  const answerMatch = block.match(/(?:正确答案|参考答案|答案|【答案】)[：:\s]*([A-Ea-e对错TFYNE√×]+)/i);
  let rawAnswer = answerMatch ? answerMatch[1].toUpperCase().trim() : '';

  // Extract explanation if present
  const explanationMatch = block.match(/(?:解析|试题解析|答案解析)[：:\s]*([\s\S]+?)(?=(?:正确答案|参考答案|答案|$))/i);
  let explanation = explanationMatch ? explanationMatch[1].trim() : undefined;

  // Text before answer line
  let mainContent = block;
  if (answerMatch && answerMatch.index !== undefined) {
    mainContent = block.substring(0, answerMatch.index).trim();
  }

  // Extract question index and title
  const indexMatch = mainContent.match(/^[（(]?(\d+)[)）]?[\.、\s]*/);
  let originalIndex: number | undefined = undefined;
  let titleAndOptions = mainContent;

  if (indexMatch) {
    originalIndex = parseInt(indexMatch[1], 10);
    titleAndOptions = mainContent.substring(indexMatch[0].length).trim();
  }

  // Extract options A, B, C, D, E
  // Support both multi-line options and single-line options: A. 选项1 B. 选项2
  const optionsRegex = /(?:^|\s|\n)([A-Ea-e])[\.、\s]+([^\n\rA-Ea-e]+?(?=(?:\s+[A-Ea-e][\.、\s]|\n[A-Ea-e][\.、\s]|$)))/gi;
  
  const options: { key: string; text: string }[] = [];
  let title = titleAndOptions;

  // Find first option position to cleanly separate question title from options
  const firstOptionMatch = titleAndOptions.search(/(?:^|\n|\s)[A-Ea-e][\.、\s]/);
  if (firstOptionMatch !== -1) {
    title = titleAndOptions.substring(0, firstOptionMatch).trim();
    const optionsText = titleAndOptions.substring(firstOptionMatch);
    
    // Parse options
    const optMatches = Array.from(optionsText.matchAll(/([A-Ea-e])[\.、\s]+([\s\S]*?)(?=(?:[A-Ea-e][\.、\s]|$))/g));
    for (const m of optMatches) {
      const key = m[1].toUpperCase();
      const text = m[2].trim().replace(/[\r\n]+/g, ' ');
      if (key && text) {
        options.push({ key, text });
      }
    }
  }

  if (!title) {
    title = titleAndOptions;
  }

  // Clean title (remove trailing tags if any)
  title = title.replace(/\s+/g, ' ').trim();

  // Normalize answer
  if (rawAnswer === '对' || rawAnswer === 'T' || rawAnswer === 'TRUE' || rawAnswer === '√' || rawAnswer === 'Y') {
    rawAnswer = 'A';
  } else if (rawAnswer === '错' || rawAnswer === 'F' || rawAnswer === 'FALSE' || rawAnswer === '×' || rawAnswer === 'N') {
    rawAnswer = 'B';
  }

  // Determine question type
  let type: QuestionType = sectionHint || 'single';

  if (rawAnswer.length > 1 && !['对', '错'].includes(rawAnswer)) {
    type = 'multiple';
  } else if (options.length === 0 || (options.length === 2 && (options[0].text.includes('正确') || options[0].text.includes('对') || options[1].text.includes('错误') || options[1].text.includes('错')))) {
    type = 'judge';
  } else if (sectionHint) {
    type = sectionHint;
  } else if (options.length >= 2) {
    type = 'single';
  }

  // Default options for judge if empty
  if (type === 'judge' && options.length === 0) {
    options.push({ key: 'A', text: '正确' });
    options.push({ key: 'B', text: '错误' });
  }

  // If answer still missing or corrupted, default to 'A'
  if (!rawAnswer) {
    rawAnswer = 'A';
  }

  // Auto detect category from title keywords
  let category = defaultCategory;
  if (title.includes('安全生产法') || title.includes('条例') || title.includes('规程') || title.includes('行政法规') || title.includes('法律') || title.includes('刑法')) {
    category = '法律法规与安全规章';
  } else if (title.includes('起重') || title.includes('塔机') || title.includes('吊篮') || title.includes('机械') || title.includes('升降机') || title.includes('泵')) {
    category = '起重机械与施工机具';
  } else if (title.includes('脚手架') || title.includes('模板') || title.includes('高处') || title.includes('悬挑') || title.includes('防护栏')) {
    category = '脚手架与高处作业';
  } else if (title.includes('基坑') || title.includes('土方') || title.includes('支护') || title.includes('开挖') || title.includes('边坡')) {
    category = '土石方与基坑工程';
  } else if (title.includes('消防') || title.includes('火灾') || title.includes('灭火') || title.includes('易燃') || title.includes('电焊')) {
    category = '消防安全与动火作业';
  } else if (title.includes('用电') || title.includes('电缆') || title.includes('变压器') || title.includes('漏电') || title.includes('接地')) {
    category = '施工临时用电安全';
  } else if (title.includes('人本') || title.includes('系统') || title.includes('管理') || title.includes('应急预案') || title.includes('隐患')) {
    category = '安全管理体系与应急';
  }

  return {
    id: `q_${originalIndex || Math.random().toString(36).substring(2, 9)}`,
    originalIndex,
    type,
    title,
    options,
    answer: rawAnswer,
    explanation,
    category,
    difficulty: type === 'multiple' ? 'hard' : (title.length > 50 ? 'medium' : 'easy')
  };
}

/**
 * Parse standard JSON input (array of Question)
 */
export function parseQuestionsJSON(jsonString: string): Question[] {
  try {
    const data = JSON.parse(jsonString);
    if (Array.isArray(data)) {
      return data.filter(item => item && item.title && item.answer).map((item, idx) => ({
        id: item.id || `q_json_${idx + 1}`,
        originalIndex: item.originalIndex || (idx + 1),
        type: item.type || (item.answer.length > 1 ? 'multiple' : (item.options?.length === 2 ? 'judge' : 'single')),
        title: item.title,
        options: Array.isArray(item.options) ? item.options : [
          { key: 'A', text: item.optionA || '正确' },
          { key: 'B', text: item.optionB || '错误' }
        ],
        answer: String(item.answer).toUpperCase().trim(),
        explanation: item.explanation || '',
        category: item.category || '通用题库',
        difficulty: item.difficulty || 'medium'
      }));
    }
    return [];
  } catch (e) {
    console.error('Failed to parse JSON questions', e);
    return [];
  }
}

/**
 * Export questions to CSV or JSON format
 */
export function exportQuestionsToJSON(questions: Question[]): string {
  return JSON.stringify(questions, null, 2);
}

export function exportQuestionsToCSV(questions: Question[]): string {
  const headers = ['题号', '题型', '分类', '题目', '选项A', '选项B', '选项C', '选项D', '选项E', '正确答案', '解析'];
  const rows = questions.map((q, idx) => {
    const optMap: Record<string, string> = {};
    q.options.forEach(o => { optMap[o.key] = o.text; });
    const escapeCsv = (str: string = '') => `"${str.replace(/"/g, '""')}"`;
    const typeLabel = q.type === 'single' ? '单选题' : (q.type === 'multiple' ? '多选题' : '判断题');
    
    return [
      q.originalIndex || (idx + 1),
      escapeCsv(typeLabel),
      escapeCsv(q.category || '安全知识'),
      escapeCsv(q.title),
      escapeCsv(optMap['A'] || ''),
      escapeCsv(optMap['B'] || ''),
      escapeCsv(optMap['C'] || ''),
      escapeCsv(optMap['D'] || ''),
      escapeCsv(optMap['E'] || ''),
      escapeCsv(q.answer),
      escapeCsv(q.explanation || '')
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}
