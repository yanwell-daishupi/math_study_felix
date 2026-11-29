import { BOOKS } from '../../src/data';
import { loadAndValidateQuestionBank } from './loader';

function pad(str: string, width: number): string {
  // Simple display width calculation for CJK + ASCII
  let visualWidth = 0;
  for (const ch of str) {
    visualWidth += ch.charCodeAt(0) > 255 ? 2 : 1;
  }
  const diff = Math.max(0, width - visualWidth);
  return str + ' '.repeat(diff);
}

function main() {
  const { chapters, questions, papers, issues } = loadAndValidateQuestionBank({
    allowUnlistedTags: true,
  });

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  if (errorCount > 0) {
    console.warn(`⚠️  注意：当前题库存在 ${errorCount} 条校验错误，请先运行 npm run qb:validate 查看详情。\n`);
  }

  const total = questions.length;
  const published = questions.filter((q) => q.status === 'published').length;
  const draft = questions.filter((q) => q.status === 'draft').length;
  const review = questions.filter((q) => q.status === 'review').length;
  const deprecated = questions.filter((q) => q.status === 'deprecated').length;

  console.log('================================================================================');
  console.log('📊 数理图鉴 · 题库覆盖度体检报告');
  console.log('================================================================================');
  console.log(
    `总题量: ${total}  |  已发布: ${published}  |  待审: ${review}  |  草稿: ${draft}  |  已下架: ${deprecated}  |  试卷数: ${papers.length}`
  );
  console.log('--------------------------------------------------------------------------------');
  console.log(
    `${pad('章节', 26)} | ${pad('总计', 4)} | D1 | D2 | D3 | D4 | D5 | 微测 | 测验`
  );
  console.log('--------------------------------------------------------------------------------');

  const diffTotals = [0, 0, 0, 0, 0];
  let quizTotal = 0;
  let examTotal = 0;

  for (const book of BOOKS) {
    console.log(`\n【${book.title} (${book.id})】`);
    const bookChapters = chapters.filter((c) => c.bookId === book.id);
    for (const ch of bookChapters) {
      const chQs = questions.filter((q) => q.chapterId === ch.id && q.status !== 'deprecated');
      const d = [1, 2, 3, 4, 5].map((lvl) => chQs.filter((q) => q.difficulty === lvl).length);
      d.forEach((cnt, idx) => (diffTotals[idx] += cnt));

      const quizCnt = chQs.filter((q) => q.usage.includes('chapter_quiz')).length;
      const examCnt = chQs.filter((q) => q.usage.includes('book_exam')).length;
      quizTotal += quizCnt;
      examTotal += examCnt;

      const label = `${ch.id} ${ch.title}`;
      console.log(
        `${pad(label, 26)} | ${String(chQs.length).padStart(4)} | ${String(d[0]).padStart(2)} | ${String(d[1]).padStart(2)} | ${String(d[2]).padStart(2)} | ${String(d[3]).padStart(2)} | ${String(d[4]).padStart(2)} | ${String(quizCnt).padStart(4)} | ${String(examCnt).padStart(4)}`
      );
    }
  }

  console.log('--------------------------------------------------------------------------------');
  console.log(
    `${pad('合计（有效题）', 26)} | ${String(total - deprecated).padStart(4)} | ${String(diffTotals[0]).padStart(2)} | ${String(diffTotals[1]).padStart(2)} | ${String(diffTotals[2]).padStart(2)} | ${String(diffTotals[3]).padStart(2)} | ${String(diffTotals[4]).padStart(2)} | ${String(quizTotal).padStart(4)} | ${String(examTotal).padStart(4)}`
  );
  console.log('================================================================================');
}

main();
