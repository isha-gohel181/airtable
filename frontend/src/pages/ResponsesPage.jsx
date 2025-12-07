import React, { memo, useState, useMemo } from 'react';
import { Loader, Download, Trash2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Input } from '../components/ui/Form.jsx';
import { useFetch, usePagination } from '../hooks/useCustomHooks.js';
import { apiService } from '../services/apiService.js';

const ResponseCard = memo(({ response, form, onDelete, onView }) => {
  const date = new Date(response.createdAt).toLocaleString();
  const answersCount = Object.keys(response.answers || {}).length;

  return (
    <Card className="hover:border-slate-300 transition-colors">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-sm text-slate-600 mb-2">{date}</p>
            <p className="text-sm text-slate-700">
              {answersCount} answer{answersCount !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onView(response)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              title="View response"
            >
              <Eye size={18} className="text-slate-600" />
            </button>
            <button
              onClick={() => onDelete(response._id)}
              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete response"
            >
              <Trash2 size={18} className="text-red-600" />
            </button>
          </div>
        </div>

        {/* Preview of first few answers */}
        <div className="space-y-1">
          {Object.entries(response.answers || {}).slice(0, 2).map(([key, value]) => {
            const question = form?.questions?.find(q => q.questionKey === key);
            return (
              <div key={key} className="text-sm">
                <span className="text-slate-600">{question?.label || key}:</span>{' '}
                <span className="text-slate-900">
                  {Array.isArray(value) ? value.join(', ') : String(value).slice(0, 50)}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
});

ResponseCard.displayName = 'ResponseCard';

const ResponseDetailModal = memo(({ response, form, onClose }) => {
  if (!response) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b border-slate-200">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Response Details</CardTitle>
              <p className="text-sm text-slate-600 mt-1">
                {new Date(response.createdAt).toLocaleString()}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              ×
            </button>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {Object.entries(response.answers || {}).map(([key, value]) => {
            const question = form?.questions?.find(q => q.questionKey === key);
            return (
              <div key={key} className="space-y-2">
                <p className="font-medium text-slate-900">
                  {question?.label || key}
                </p>
                <p className="text-slate-700 bg-slate-50 p-3 rounded-lg">
                  {Array.isArray(value) ? value.join(', ') : String(value)}
                </p>
              </div>
            );
          })}
        </CardContent>

        <div className="p-6 border-t border-slate-200 flex justify-end">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </Card>
    </div>
  );
});

ResponseDetailModal.displayName = 'ResponseDetailModal';

const ResponsesPage = memo(() => {
  const formId = window.location.pathname.split('/')[2];
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResponse, setSelectedResponse] = useState(null);
  const token = localStorage.getItem('accessToken');

  const { data: form, loading: formLoading } = useFetch(
    () => apiService.getFormById(formId),
    [formId]
  );

  const { data: responses, loading: responsesLoading, refetch } = useFetch(
    () => token ? apiService.getResponses(formId, token) : Promise.resolve([]),
    [formId, token]
  );

  const loading = formLoading || responsesLoading;

  // Filter responses based on search
  const filteredResponses = useMemo(() => {
    if (!responses) return [];
    
    return responses.filter(response => {
      const searchLower = searchTerm.toLowerCase();
      return Object.values(response.answers || {}).some(value =>
        String(value).toLowerCase().includes(searchLower)
      );
    });
  }, [responses, searchTerm]);

  // Pagination
  const {
    currentPage,
    totalPages,
    paginatedItems,
    goToPage,
    hasNextPage,
    hasPrevPage,
  } = usePagination(filteredResponses, 12);

  const handleDeleteResponse = async (responseId) => {
    if (window.confirm('Are you sure you want to delete this response?')) {
      try {
        await apiService.deleteResponse(responseId, token);
        refetch();
      } catch (err) {
        alert('Failed to delete response');
      }
    }
  };

  const handleExportCSV = () => {
    if (!responses || responses.length === 0) return;

    // Create CSV content
    const headers = ['Date', ...form.questions.map(q => q.label)];
    const rows = responses.map(response => {
      return [
        new Date(response.createdAt).toLocaleString(),
        ...form.questions.map(q => {
          const value = response.answers[q.questionKey];
          return Array.isArray(value) ? value.join('; ') : value || '';
        }),
      ];
    });

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `responses-${formId}-${Date.now()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-slate-600 mb-4">
            <a href="/dashboard" className="hover:text-slate-900">Forms</a>
            <ChevronRight size={16} />
            <span>{form?.name || 'Form'}</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Responses</h1>
              <p className="text-slate-600">
                {responses?.length || 0} response{responses?.length !== 1 ? 's' : ''}
              </p>
            </div>

            <Button onClick={handleExportCSV} disabled={!responses || responses.length === 0}>
              <Download size={20} />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <Input
            type="search"
            placeholder="Search responses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader size={32} className="animate-spin text-slate-400" />
          </div>
        ) : filteredResponses.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-slate-600">
                {responses?.length === 0
                  ? 'No responses yet. Share your form to start collecting responses.'
                  : 'No responses match your search.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              {paginatedItems.map(response => (
                <ResponseCard
                  key={response._id}
                  response={response}
                  form={form}
                  onDelete={handleDeleteResponse}
                  onView={setSelectedResponse}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={!hasPrevPage}
                >
                  <ChevronLeft size={16} />
                  Previous
                </Button>

                <span className="text-sm text-slate-600">
                  Page {currentPage} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={!hasNextPage}
                >
                  Next
                  <ChevronRight size={16} />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {selectedResponse && (
        <ResponseDetailModal
          response={selectedResponse}
          form={form}
          onClose={() => setSelectedResponse(null)}
        />
      )}
    </AppLayout>
  );
});

ResponsesPage.displayName = 'ResponsesPage';

export default ResponsesPage;
