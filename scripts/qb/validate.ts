import { loadAndValidateQuestionBank } from './loader';

function main() {
  const allowUnlistedTags = process.argv.includes('--allow-unlisted-tags');
  const strictWarnings = process.argv.includes('--strict');

  const result = loadAndValidateQuestionBank({ allowUnlistedTags });
  const errors = result.issues.filter((i) => i.severity === 'error');
  const warnings = result.issues.filter((i) => i.severity === 'warning');

  if (warnings.length > 0) {
    console.log(`\n⚠️  发现 ${warnings.length} 条警告：`);
    for (const w of warnings) {
      const loc = [w.file, w.questionId, w.field].filter(Boolean).join(' › ');
      console.log(`  [WARN] ${loc}: ${w.message}`);
    }
  }

  if (errors.length > 0) {
    console.error(`\n❌ 校验失败，发现 ${errors.length} 条错误：`);
    for (const e of errors) {
      const loc = [e.file, e.questionId, e.field].filter(Boolean).join(' › ');
      console.error(`  [ERR]  ${loc}: ${e.message}`);
    }
    process.exit(1);
  }

  if (strictWarnings && warnings.length > 0) {
    console.error('\n❌ 严格模式下存在警告，校验未通过。');
    process.exit(1);
  }

  const publishedCount = result.questions.filter((q) => q.status === 'published').length;
  console.log(
    `✅ 题库校验通过！共检查 ${result.questions.length} 道题（已发布 ${publishedCount} 题）、${result.papers.length} 套试卷，0 个错误${warnings.length > 0 ? `（${warnings.length} 条警告）` : ''}。`
  );
}

main();
