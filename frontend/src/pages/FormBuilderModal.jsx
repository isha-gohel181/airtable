import React, { memo, useState, useCallback } from 'react';
import { X, Plus, Trash2, Settings, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/Dialog.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input, Label, Select, Checkbox } from '../components/ui/Form.jsx';
import { Card, CardContent } from '../components/ui/Card.jsx';
import { useFetch, useForm } from '../hooks/useCustomHooks.js';
import { apiService } from '../services/apiService.js';
import ConditionalLogicBuilder from '../components/ConditionalLogicBuilder.jsx';

const QuestionEditor = memo(({ question, index, onUpdate, onDelete, onConfigureLogic }) => {
  const { values, handleChange, setFieldValue } = useForm(question);

  const handleFieldChange = (e) => {
    handleChange(e);
    const { name, value } = e.target;
    onUpdate(index, { ...values, [name]: value });
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <Label className="text-xs uppercase tracking-wide text-slate-500 mb-2 block">
                Question {index + 1}
              </Label>
              <Input
                type="text"
                name="label"
                placeholder="Question text"
                value={values.label}
                onChange={handleFieldChange}
                className="mb-3"
              />
            </div>
            <button
              onClick={() => onDelete(index)}
              className="p-2 hover:bg-red-50 rounded-lg text-red-600 ml-2"
            >
              <Trash2 size={18} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor={`type-${index}`} className="text-xs mb-2 block">Type</Label>
              <Select
                id={`type-${index}`}
                name="type"
                value={values.type}
                onChange={handleFieldChange}
              >
                <option value="shortText">Short Text</option>
                <option value="longText">Long Text</option>
                <option value="singleSelect">Single Select</option>
                <option value="multiSelect">Multi Select</option>
                <option value="attachment">Attachment</option>
              </Select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  name="required"
                  checked={values.required}
                  onChange={handleFieldChange}
                />
                <span className="text-sm text-slate-700">Required</span>
              </label>
            </div>
          </div>

          <button
            onClick={() => onConfigureLogic(index)}
            className="text-sm text-slate-600 hover:text-slate-900 flex items-center gap-1"
          >
            <Settings size={14} />
            Configure conditional logic
          </button>
        </div>
      </CardContent>
    </Card>
  );
});

QuestionEditor.displayName = 'QuestionEditor';

const FormBuilderModal = memo(({ form, onClose, onSave }) => {
  const [formData, setFormData] = useState(form || {
    name: '',
    description: '',
    questions: [],
    airtableBaseId: '',
    airtableTableId: '',
  });
  const [questions, setQuestions] = useState(form?.questions || []);
  const [showBaseSelect, setShowBaseSelect] = useState(!form);
  const [selectedBase, setSelectedBase] = useState(form?.airtableBaseId || '');
  const [selectedTable, setSelectedTable] = useState(form?.airtableTableId || '');
  const [isSaving, setIsSaving] = useState(false);
  const [logicModalQuestion, setLogicModalQuestion] = useState(null);
  const token = localStorage.getItem('accessToken');

  const { data: bases } = useFetch(() => apiService.getBases(token), [token]);
  const { data: tables } = useFetch(
    () => selectedBase ? apiService.getTablesForBase(selectedBase, token) : Promise.resolve([]),
    [selectedBase, token]
  );

  const handleAddQuestion = useCallback(() => {
    setQuestions(prev => [...prev, {
      questionKey: `q${Date.now()}`,
      label: '',
      type: 'shortText',
      required: false,
      fieldId: '',
      conditionalRules: { logic: 'AND', conditions: [] },
    }]);
  }, []);

  const handleUpdateQuestion = useCallback((index, updatedQuestion) => {
    setQuestions(prev => {
      const newQuestions = [...prev];
      newQuestions[index] = updatedQuestion;
      return newQuestions;
    });
  }, []);

  const handleDeleteQuestion = useCallback((index) => {
    setQuestions(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleSaveForm = async () => {
    if (!formData.name) {
      alert('Please enter a form name');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        questions,
        airtableBaseId: selectedBase,
        airtableTableId: selectedTable,
      };

      if (form) {
        await apiService.updateForm(form._id, payload, token);
      } else {
        await apiService.createForm(payload, token);
      }

      onSave();
    } catch (err) {
      alert('Failed to save form');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        onClose={onClose}
      >
        <DialogHeader>
          <DialogTitle>
            {form ? 'Edit Form' : 'Create New Form'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Form Details */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Form Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="My Awesome Form"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                type="text"
                placeholder="Optional description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>

          {/* Airtable Selection */}
          {showBaseSelect && (
            <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <Label htmlFor="base">Select Airtable Base</Label>
                <Select
                  id="base"
                  value={selectedBase}
                  onChange={(e) => {
                    setSelectedBase(e.target.value);
                    setSelectedTable('');
                  }}
                >
                  <option value="">Choose a base...</option>
                  {bases?.map(base => (
                    <option key={base.id} value={base.id}>
                      {base.name}
                    </option>
                  ))}
                </Select>
              </div>

              {selectedBase && (
                <div>
                  <Label htmlFor="table">Select Table</Label>
                  <Select
                    id="table"
                    value={selectedTable}
                    onChange={(e) => setSelectedTable(e.target.value)}
                  >
                    <option value="">Choose a table...</option>
                    {tables?.map(table => (
                      <option key={table.id} value={table.id}>
                        {table.name}
                      </option>
                    ))}
                  </Select>
                </div>
              )}

              <Button
                variant="secondary"
                onClick={() => setShowBaseSelect(false)}
                disabled={!selectedBase || !selectedTable}
                className="w-full"
              >
                Continue
              </Button>
            </div>
          )}

          {/* Questions */}
          {!showBaseSelect && (
            <>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-900">Questions</h3>
                  <Button onClick={handleAddQuestion} variant="secondary" size="sm">
                    <Plus size={16} />
                    Add Question
                  </Button>
                </div>

                {questions.length === 0 ? (
                  <Card>
                    <CardContent className="p-6 text-center">
                      <p className="text-slate-600 mb-4">No questions yet</p>
                      <Button onClick={handleAddQuestion}>Add Question</Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {questions.map((question, index) => (
                      <QuestionEditor
                        key={question.questionKey}
                        question={question}
                        index={index}
                        onUpdate={handleUpdateQuestion}
                        onDelete={handleDeleteQuestion}
                        onConfigureLogic={(idx) => {
                          setLogicModalQuestion(questions[idx]);
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          {!showBaseSelect && (
            <Button onClick={handleSaveForm} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Form'}
            </Button>
          )}
        </div>
      </DialogContent>

      {logicModalQuestion && (
        <ConditionalLogicBuilder
          question={logicModalQuestion}
          questions={questions}
          onSave={(updatedQuestion) => {
            const index = questions.findIndex(q => q.questionKey === updatedQuestion.questionKey);
            handleUpdateQuestion(index, updatedQuestion);
            setLogicModalQuestion(null);
          }}
          onClose={() => setLogicModalQuestion(null)}
        />
      )}
    </Dialog>
  );
});

FormBuilderModal.displayName = 'FormBuilderModal';

export default FormBuilderModal;
