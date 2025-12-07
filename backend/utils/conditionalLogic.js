function shouldShowQuestion(rules, answersSoFar) {
  if (!rules) return true;

  const { logic, conditions } = rules;
  const results = conditions.map(condition => {
    const { questionKey, operator, value } = condition;
    const answer = answersSoFar[questionKey];

    if (answer === undefined || answer === null) return false;

    switch (operator) {
      case 'equals':
        return answer === value;
      case 'notEquals':
        return answer !== value;
      case 'contains':
        return typeof answer === 'string' && answer.includes(value);
      default:
        return false;
    }
  });

  if (logic === 'AND') {
    return results.every(result => result);
  } else if (logic === 'OR') {
    return results.some(result => result);
  }

  return false;
}

module.exports = { shouldShowQuestion };