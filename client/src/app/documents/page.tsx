'use client';

import { useState, useEffect } from 'react';
import { FileText, Trash2, Upload, FileUp, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import api from '@/lib/axios';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchDocuments = async () => {
    try {
      const { data } = await api.get('/documents');
      setDocuments(data);
    } catch (error) {
      console.error('Failed to fetch documents', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setMessage({ text: '', type: '' });

    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage({ text: 'Document uploaded and processed successfully!', type: 'success' });
      setFile(null);
      fetchDocuments();
    } catch (error: any) {
      setMessage({
        text: error.response?.data?.message || 'Failed to upload document.',
        type: 'error'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      await api.delete(`/documents/${id}`);
      fetchDocuments();
    } catch (error) {
      alert('Failed to delete document');
    }
  };

  return (
    <DashboardShell>
      <div className="animate-fade-in max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Knowledge Base</h1>
          <p className="text-gray-500 text-sm">Manage documents used by your AI assistant.</p>
        </div>

        {/* Upload Section */}
        <div className="card p-6 rounded-xl mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Upload New Document</h2>

          {message.text && (
            <div className={`p-3 rounded-lg mb-4 flex items-center gap-2 text-sm ${
              message.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span className="font-medium">{message.text}</span>
            </div>
          )}

          <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-3 items-start md:items-center">
            <div className="flex-1 w-full">
              <input
                type="file"
                id="file-upload"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
              />
              <label
                htmlFor="file-upload"
                className="flex items-center justify-center gap-2 w-full input-field border-dashed border-2 py-3 px-4 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <FileUp className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">
                  {file ? file.name : 'Choose a file (PDF, DOCX, TXT)'}
                </span>
              </label>
            </div>
            <button
              type="submit"
              disabled={!file || uploading}
              className="btn-primary px-6 py-3 w-full md:w-auto rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload
                </>
              )}
            </button>
          </form>
          <p className="text-xs text-gray-400 mt-3">Max file size: 10MB. Content will be chunked and vectorized automatically.</p>
        </div>

        {/* Documents List */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">Your Documents</h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
            </div>
          ) : documents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc: any) => (
                <div key={doc._id} className="card p-5 rounded-xl flex flex-col group hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <button
                      onClick={() => handleDelete(doc._id)}
                      className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1.5 rounded-md hover:bg-red-50"
                      title="Delete document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-medium text-slate-900 mb-1 text-sm truncate" title={doc.fileName}>{doc.fileName}</h3>
                  <div className="flex items-center justify-between mt-auto pt-3 text-xs">
                    <span className="text-gray-400">{new Date(doc.uploadDate).toLocaleDateString()}</span>
                    {doc.vectorized && (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-xs">
                        Vectorized
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-12 rounded-xl text-center">
              <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <FileText className="w-7 h-7 text-gray-400" />
              </div>
              <h3 className="text-base font-medium text-slate-900 mb-1">No documents found</h3>
              <p className="text-gray-500 text-sm max-w-sm mx-auto">
                Upload your first document above to start building your knowledge base.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
