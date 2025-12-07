import React, { memo, useState, useMemo } from 'react';
import { Plus, MoreHorizontal, Loader, Eye, Edit, Trash2, Calendar } from 'lucide-react';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Input } from '../components/ui/Form.jsx';
import { Dropdown, DropdownItem, DropdownDivider } from '../components/ui/Dropdown.jsx';
import { useFetch } from '../hooks/useCustomHooks.js';
import { apiService } from '../services/apiService.js';
import FormBuilderModal from './FormBuilderModal.jsx';

const FormCard = memo(({ form, onEdit, onDelete, onView }) => {
  const questionsCount = form.questions?.length || 0;
  const date = new Date(form.createdAt).toLocaleDateString();

  return (
    <Card className="group hover:border-slate-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-slate-900 group-hover:text-slate-700 transition-colors">
              {form.name || 'Untitled Form'}
            </h3>
            <p className="text-sm text-slate-600 flex items-center gap-1 mt-1">
              <Calendar size={14} />
              {date}
            </p>
          </div>

          <Dropdown
            trigger={
              <button className="p-1 hover:bg-slate-100 rounded opacity-0 group-hover:opacity-100 transition-all">
                <MoreHorizontal size={18} />
              </button>
            }
            align="right"
          >
            <DropdownItem onClick={() => onView(form._id)}>
              <Eye size={14} className="inline mr-2" />
              View
            </DropdownItem>
            <DropdownItem onClick={() => onEdit(form)}>
              <Edit size={14} className="inline mr-2" />
              Edit
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem onClick={() => onDelete(form._id)}>
              <Trash2 size={14} className="inline mr-2" />
              Delete
            </DropdownItem>
          </Dropdown>
        </div>

        <div className="text-sm text-slate-600">
          {questionsCount} question{questionsCount !== 1 ? 's' : ''}
        </div>
      </CardContent>
    </Card>
  );
});

FormCard.displayName = 'FormCard';

const DashboardPage = memo(() => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFormBuilder, setShowFormBuilder] = useState(false);
  const [editingForm, setEditingForm] = useState(null);
  const token = localStorage.getItem('accessToken');

  const { data: forms, loading, error, refetch } = useFetch(
    () => token ? apiService.getForms(token) : Promise.resolve([]),
    [token]
  );

  // Memoized filtered forms
  const filteredForms = useMemo(() => {
    if (!forms) return [];
    return forms.filter(form =>
      (form.name || 'Untitled Form').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [forms, searchTerm]);

  const handleCreateForm = () => {
    setEditingForm(null);
    setShowFormBuilder(true);
  };

  const handleEditForm = (form) => {
    setEditingForm(form);
    setShowFormBuilder(true);
  };

  const handleDeleteForm = async (formId) => {
    if (window.confirm('Are you sure you want to delete this form?')) {
      try {
        await apiService.deleteForm(formId, token);
        refetch();
      } catch (err) {
        alert('Failed to delete form');
      }
    }
  };

  const handleViewForm = (formId) => {
    window.location.href = `/form/${formId}`;
  };

  const handleFormSaved = () => {
    setShowFormBuilder(false);
    refetch();
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Forms</h1>
            <p className="text-slate-600">Manage and create dynamic forms for your Airtable base</p>
          </div>
          <Button onClick={handleCreateForm} size="lg">
            <Plus size={20} />
            Create Form
          </Button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <Input
            type="search"
            placeholder="Search forms..."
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
        ) : error ? (
          <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700">
            Failed to load forms. Please try again.
          </div>
        ) : filteredForms.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="text-slate-400 mb-4">
                <FileText size={48} className="mx-auto mb-4" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No forms yet</h3>
              <p className="text-slate-600 mb-6">Create your first form to get started</p>
              <Button onClick={handleCreateForm}>Create Form</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredForms.map(form => (
              <FormCard
                key={form._id}
                form={form}
                onEdit={handleEditForm}
                onDelete={handleDeleteForm}
                onView={handleViewForm}
              />
            ))}
          </div>
        )}
      </div>

      {showFormBuilder && (
        <FormBuilderModal
          form={editingForm}
          onClose={() => setShowFormBuilder(false)}
          onSave={handleFormSaved}
        />
      )}
    </AppLayout>
  );
});

DashboardPage.displayName = 'DashboardPage';

export default DashboardPage;
