export interface Rule {
  rule_key: string;
  label: string;
  question: string;
  operator: 'equals' | 'has_any_except';
  value?: unknown;
  exceptions?: string[];
  show_answer_of?: string[];
  sort_order: number;
}

export interface AttentionFlag {
  rule_key: string;
  label: string;
  answer_text: string;
  sort_order: number;
}

export function calculateFlags(
  answers: Record<string, unknown>,
  rules: Rule[]
): AttentionFlag[] {
  const flags: AttentionFlag[] = [];

  for (const rule of rules) {
    const answer = answers[rule.question];
    let triggered = false;

    if (rule.operator === 'equals') {
      triggered = answer === rule.value;
    } else if (rule.operator === 'has_any_except') {
      if (!Array.isArray(answer) || answer.length === 0) {
        triggered = false;
      } else {
        const exceptions = rule.exceptions ?? [];
        triggered = answer.some((v: unknown) => !exceptions.includes(String(v)));
      }
    }

    if (triggered) {
      let answerText = '';
      if (rule.show_answer_of && rule.show_answer_of.length > 0) {
        answerText = rule.show_answer_of
          .map((key) => {
            const val = answers[key];
            if (Array.isArray(val)) return val.join(', ');
            return val != null ? String(val) : '';
          })
          .filter(Boolean)
          .join(', ');
      } else {
        const val = answer;
        answerText = Array.isArray(val) ? val.join(', ') : val != null ? String(val) : '';
      }

      flags.push({
        rule_key: rule.rule_key,
        label: rule.label,
        answer_text: answerText,
        sort_order: rule.sort_order,
      });
    }
  }

  return flags.sort((a, b) => a.sort_order - b.sort_order);
}
