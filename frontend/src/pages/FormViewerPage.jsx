import React, { memo, useState, useEffect, useMemo, useCallback } from 'react';
import { Loader, Send, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button.jsx';
import { Input, Textarea, Label, Select, Checkbox, Radio } from '../components/ui/Form.jsx';
import { Card, CardContent } from '../components/ui/Card.jsx';
import { useFetch } from '../hooks/useCustomHooks.js';
import { apiService } from '../services/apiService.js';

const QuestionField = memo(({ question, value, onChange, error }) => {
  const renderInput = () => {
    switch (question.type) {
      case 'shortText':
        return (
          <Input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(question.questionKey, e.target.value)}
            placeholder="Your answer"
            required={question.required}
          />
        );

      case 'longText':
        return (
          <Textarea
            value={value || ''}
            onChange={(e) => onChange(question.questionKey, e.target.value)}
            placeholder="Your answer"
            required={question.required}
            rows={4}
          />
        );

      case 'singleSelect':
        return (
          <Select
            value={value || ''}
            onChange={(e) => onChange(question.questionKey, e.target.value)}
            required={question.required}
          >
            <option value="">Select an option</option>
            {question.options?.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        );

      case 'multiSelect':
        return (
          <div className="space-y-2">
            {question.options?.map(option => (
              <label key={option} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={value?.includes(option) || false}
                  onChange={(e) => {
                    const newValue = e.target.checked
                      ? [...(value || []), option]
                      : (value || []).filter(v => v !== option);
                    onChange(question.questionKey, newValue);
                  }}
                />
                <span className="text-sm text-slate-700">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'attachment':
        return (
          <input
            type="file"
            onChange={(e) => onChange(question.questionKey, e.target.files[0])}
            className="text-sm text-slate-700"
            required={question.required}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-2">
      <Label>
        {question.label}
        {question.required && <span className="text-red-600 ml-1">*</span>}
      </Label>
      {renderInput()}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
});

QuestionField.displayName = 'QuestionField';

const FormViewerPage = memo(() => {
  const formId = window.location.pathname.split('/').pop();
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { data: form, loading, error } = useFetch(
    () => apiService.getFormById(formId),
    [formId]
  );

  // Evaluate conditional logic
  const evaluateCondition = useCallback((condition) => {
    const { questionKey, operator, value } = condition;
    const answer = answers[questionKey];

    switch (operator) {
      case 'equals':
        return answer === value;
      case 'notEquals':
        return answer !== value;
      case 'contains':
        return String(answer).toLowerCase().includes(String(value).toLowerCase());
      default:
        return false;
    }
  }, [answers]);

  const shouldShowQuestion = useCallback((question) => {
    if (!question.conditionalRules?.conditions?.length) {
      return true;
    }

    const { logic, conditions } = question.conditionalRules;
    
    if (logic === 'AND') {
      return conditions.every(evaluateCondition);
    } else {
      return conditions.some(evaluateCondition);
    }
  }, [evaluateCondition]);

  // Memoized visible questions
  const visibleQuestions = useMemo(() => {
    if (!form?.questions) return [];
    return form.questions.filter(shouldShowQuestion);
  }, [form, shouldShowQuestion]);

  const handleChange = useCallback((questionKey, value) => {
    setAnswers(prev => ({ ...prev, [questionKey]: value }));
    setErrors(prev => ({ ...prev, [questionKey]: null }));
  }, []);

  const validateForm = () => {
    const newErrors = {};
    
    visibleQuestions.forEach(question => {
      if (question.required && !answers[question.questionKey]) {
        newErrors[question.questionKey] = 'This field is required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await apiService.submitFormResponse(formId, answers);
      setSubmitted(true);
    } catch (err) {
      alert('Failed to submit form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 flex items-center justify-center">
        <Loader size={32} className="animate-spin text-slate-400" />
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <p className="text-slate-700">Form not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Thank you!</h2>
            <p className="text-slate-600">Your response has been submitted successfully.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            {form.name || 'Untitled Form'}
          </h1>
          {form.description && (
            <p className="text-slate-600">{form.description}</p>
          )}
        </div>

        {/* Form */}
        <Card>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {visibleQuestions.map((question, index) => (
                <QuestionField
                  key={question.questionKey}
                  question={question}
                  value={answers[question.questionKey]}
                  onChange={handleChange}
                  error={errors[question.questionKey]}
                />
              ))}

              {visibleQuestions.length === 0 && (
                <p className="text-center text-slate-600">
                  No questions available
                </p>
              )}

              <div className="pt-4 flex justify-end">
                <Button
                  type="submit"
                  disabled={isSubmitting || visibleQuestions.length === 0}
                  size="lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Submit
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
});

FormViewerPage.displayName = 'FormViewerPage';

export default FormViewerPage;
