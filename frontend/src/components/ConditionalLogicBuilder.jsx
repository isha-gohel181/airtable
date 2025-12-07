import React, { memo, useState, useCallback } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog.jsx';
import { Button } from './ui/button.jsx';
import { Label, Select } from './ui/Form.jsx';
import { Card, CardContent } from './ui/Card.jsx';

const ConditionRow = memo(({ condition, index, questions, onUpdate, onDelete }) => {
  return (
    <Card className="mb-3">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs mb-1 block">If</Label>
              <Select
                value={condition.questionKey}
                onChange={(e) => onUpdate(index, { ...condition, questionKey: e.target.value })}
              >
                <option value="">Select question</option>
                {questions.map(q => (
                  <option key={q.questionKey} value={q.questionKey}>
                    {q.label || 'Untitled'}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label className="text-xs mb-1 block">Condition</Label>
              <Select
                value={condition.operator}
                onChange={(e) => onUpdate(index, { ...condition, operator: e.target.value })}
              >
                <option value="equals">Equals</option>
                <option value="notEquals">Not equals</option>
                <option value="contains">Contains</option>
              </Select>
            </div>

            <div>
              <Label className="text-xs mb-1 block">Value</Label>
              <input
                type="text"
                className="flex h-9 w-full rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm"
                value={condition.value}
                onChange={(e) => onUpdate(index, { ...condition, value: e.target.value })}
                placeholder="Enter value"
              />
            </div>
          </div>

          <button
            onClick={() => onDelete(index)}
            className="p-2 hover:bg-red-50 rounded-lg text-red-600 mt-5"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </CardContent>
    </Card>
  );
});

ConditionRow.displayName = 'ConditionRow';

const ConditionalLogicBuilder = memo(({ question, questions, onSave, onClose }) => {
  const [logic, setLogic] = useState(question.conditionalRules?.logic || 'AND');
  const [conditions, setConditions] = useState(
    question.conditionalRules?.conditions || []
  );

  const availableQuestions = questions.filter(q => q.questionKey !== question.questionKey);

  const handleAddCondition = useCallback(() => {
    setConditions(prev => [...prev, {
      questionKey: '',
      operator: 'equals',
      value: '',
    }]);
  }, []);

  const handleUpdateCondition = useCallback((index, updatedCondition) => {
    setConditions(prev => {
      const newConditions = [...prev];
      newConditions[index] = updatedCondition;
      return newConditions;
    });
  }, []);

  const handleDeleteCondition = useCallback((index) => {
    setConditions(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleSave = () => {
    onSave({
      ...question,
      conditionalRules: {
        logic,
        conditions: conditions.filter(c => c.questionKey && c.value),
      },
    });
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl" onClose={onClose}>
        <DialogHeader>
          <DialogTitle>
            Conditional Logic for: {question.label || 'Question'}
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-6">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-700">
              Show this question only when the following conditions are met:
            </p>
          </div>

          {/* Logic Selector */}
          {conditions.length > 1 && (
            <div className="flex items-center gap-4">
              <Label>Match:</Label>
              <div className="flex gap-2">
                <button
                  onClick={() => setLogic('AND')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    logic === 'AND'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  All conditions
                </button>
                <button
                  onClick={() => setLogic('OR')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    logic === 'OR'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Any condition
                </button>
              </div>
            </div>
          )}

          {/* Conditions */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Label>Conditions</Label>
              <Button
                onClick={handleAddCondition}
                variant="secondary"
                size="sm"
                disabled={availableQuestions.length === 0}
              >
                <Plus size={16} />
                Add Condition
              </Button>
            </div>

            {conditions.length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-slate-600 mb-4">
                    No conditions set. This question will always be visible.
                  </p>
                  <Button onClick={handleAddCondition} disabled={availableQuestions.length === 0}>
                    Add Condition
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div>
                {conditions.map((condition, index) => (
                  <ConditionRow
                    key={index}
                    condition={condition}
                    index={index}
                    questions={availableQuestions}
                    onUpdate={handleUpdateCondition}
                    onDelete={handleDeleteCondition}
                  />
                ))}
              </div>
            )}

            {availableQuestions.length === 0 && (
              <p className="text-sm text-slate-600 mt-3">
                Add more questions to create conditional logic.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Logic
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
});

ConditionalLogicBuilder.displayName = 'ConditionalLogicBuilder';

export default ConditionalLogicBuilder;
