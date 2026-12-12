import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { useKnowledgeBase } from "../hooks/use-knowledge-bases";
import {
  useDeleteDocument,
  useDocuments,
  useProcessDocument,
  useUploadDocument,
} from "../../../features/documents/hooks/use-documents";
import type {
  DocumentStatus,
  KnowledgeDocument,
} from "../../../features/documents/api/documents.api";
import { createPortal } from "react-dom";
import { AskPanel } from "../components/ask-panel";

function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024) {
    return `${sizeBytes} B`;
  }

  if (sizeBytes < 1024 * 1024) {
    return `${(sizeBytes / 1024).toFixed(1)} KB`;
  }

  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

function statusClassName(status: DocumentStatus) {
  switch (status) {
    case "READY":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
    case "FAILED":
      return "border-red-400/20 bg-red-400/10 text-red-300";
    case "PROCESSING":
      return "border-amber-400/20 bg-amber-400/10 text-amber-300";
    default:
      return "border-indigo-400/20 bg-indigo-400/10 text-indigo-300";
  }
}

export function KnowledgeBaseDetailPage() {
  const { knowledgeBaseId = "" } = useParams();

  const knowledgeBase = useKnowledgeBase(knowledgeBaseId);
  const documents = useDocuments(knowledgeBaseId);
  const upload = useUploadDocument(knowledgeBaseId);
  const hasReadyDocuments =
    documents.data?.some((document) => document.status === "READY") ?? false;
  const processDocument = useProcessDocument(knowledgeBaseId);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");

  const deleteDocument = useDeleteDocument(knowledgeBaseId);

  const [documentToDelete, setDocumentToDelete] =
    useState<KnowledgeDocument | null>(null);

  function handleFileChange(file: File | undefined) {
    setFileError("");

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const isSupported =
      file.name.toLowerCase().endsWith(".txt") ||
      file.name.toLowerCase().endsWith(".md");

    if (!isSupported) {
      setSelectedFile(null);
      setFileError(
        "Choose a .txt or .md file. These are the supported processing formats.",
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setSelectedFile(null);
      setFileError("The maximum file size is 10 MB.");
      return;
    }

    setSelectedFile(file);
  }

  function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedFile) {
      setFileError("Choose a file first.");
      return;
    }

    upload.mutate(selectedFile, {
      onSuccess: () => setSelectedFile(null),
    });
  }

  if (knowledgeBase.isPending) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-slate-300">
        Loading knowledge base…
      </main>
    );
  }

  if (knowledgeBase.isError || !knowledgeBase.data) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        <p>Could not load this knowledge base.</p>
        <Link
          to="/dashboard"
          className="mt-4 inline-block text-indigo-300 hover:text-indigo-200"
        >
          Back to dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-medium tracking-wide text-indigo-300">
              KNOWLEDGE BASE
            </p>

            <h1 className="mt-3 text-3xl font-semibold">
              {knowledgeBase.data.name}
            </h1>

            {knowledgeBase.data.description && (
              <p className="mt-3 max-w-3xl text-slate-400">
                {knowledgeBase.data.description}
              </p>
            )}
          </div>

          <Link
            to="/dashboard"
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-indigo-400/30 hover:bg-indigo-400/10 hover:text-white"
          >
            <span aria-hidden="true">←</span>
            Back
          </Link>
        </div>

        <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="rounded-2xl border border-white/10 bg-slate-900/80 p-6">
            {/* Documents section */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Documents</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Upload and process files for retrieval.
                </p>
              </div>
              {documents.data && (
                <span className="text-sm text-slate-400">
                  {documents.data.length}{" "}
                  {documents.data.length === 1 ? "document" : "documents"}
                </span>
              )}
            </div>

            {documents.isPending && (
              <p className="mt-8 text-sm text-slate-400">Loading documents…</p>
            )}

            {documents.isError && (
              <div className="mt-8 rounded-xl border border-red-400/20 bg-red-400/5 p-4">
                <p className="text-sm text-red-300">
                  Could not load documents.
                </p>
                <button
                  onClick={() => void documents.refetch()}
                  className="mt-3 cursor-pointer text-sm text-indigo-300 hover:text-indigo-200"
                >
                  Try again
                </button>
              </div>
            )}

            {documents.isSuccess && documents.data.length === 0 && (
              <div className="mt-8 rounded-xl border border-dashed border-white/15 p-8 text-center">
                <h3 className="font-medium">No documents yet</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Upload a text or Markdown file to get started.
                </p>
              </div>
            )}

            {documents.isSuccess && documents.data.length > 0 && (
              <div className="mt-6 grid gap-4">
                {documents.data.map((document) => {
                  const canProcess =
                    document.status === "UPLOADED" ||
                    document.status === "FAILED" ||
                    document.status === "CHUNKED";

                  const isProcessingThisDocument =
                    processDocument.isPending &&
                    processDocument.variables === document.id;

                  return (
                    <article
                      key={document.id}
                      className="rounded-xl border border-white/10 bg-slate-950/70 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="truncate font-medium">
                            {document.originalName}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
                            {formatFileSize(document.sizeBytes)} ·{" "}
                            {new Date(document.createdAt).toLocaleDateString()}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium ${statusClassName(document.status)}`}
                        >
                          {document.status}
                        </span>
                      </div>

                      {document.errorMessage && (
                        <p className="mt-3 text-sm text-red-300">
                          {document.errorMessage}
                        </p>
                      )}

                      {canProcess && (
                        <button
                          onClick={() => processDocument.mutate(document.id)}
                          disabled={processDocument.isPending}
                          className="mt-4 cursor-pointer rounded-lg bg-indigo-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isProcessingThisDocument
                            ? "Processing…"
                            : document.status === "FAILED"
                              ? "Retry processing"
                              : "Process document"}
                        </button>
                      )}
                      {/* Delete button */}
                      <button
                        type="button"
                        onClick={() => setDocumentToDelete(document)}
                        disabled={deleteDocument.isPending}
                        className="mt-4 ml-3 cursor-pointer rounded-lg border border-red-400/30 px-3 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <aside className="h-fit rounded-2xl border border-white/10 bg-slate-900/80 p-6">
            {/* Upload form */}
            <h2 className="text-xl font-semibold">Upload a document</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Currently, TXT and Markdown files can be processed. Maximum size:
              10 MB.
            </p>

            <form onSubmit={handleUpload} className="mt-6 grid gap-4">
              <input
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                onChange={(event) => handleFileChange(event.target.files?.[0])}
                className="block w-full cursor-pointer rounded-lg border border-white/10 bg-slate-950 text-sm text-slate-300 file:mr-4 file:cursor-pointer file:border-0 file:bg-indigo-500 file:px-4 file:py-3 file:font-medium file:text-white hover:file:bg-indigo-400"
              />

              {selectedFile && (
                <p className="break-all text-sm text-slate-400">
                  Selected: {selectedFile.name}
                </p>
              )}

              {fileError && <p className="text-sm text-red-300">{fileError}</p>}

              <button
                type="submit"
                disabled={!selectedFile || upload.isPending}
                className="cursor-pointer rounded-lg bg-indigo-500 px-4 py-3 font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {upload.isPending ? "Uploading…" : "Upload document"}
              </button>
            </form>
          </aside>
        </div>
        <div className="mt-8">
          <AskPanel
            knowledgeBaseId={knowledgeBaseId}
            hasReadyDocuments={hasReadyDocuments}
          />
        </div>
      </section>

      {documentToDelete &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setDocumentToDelete(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-document-title"
              className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl shadow-black/40"
            >
              <div className="mb-5 flex size-12 items-center justify-center rounded-xl border border-red-400/20 bg-red-400/10 text-red-300">
                <span aria-hidden="true" className="text-xl">
                  !
                </span>
              </div>

              <h2
                id="delete-document-title"
                className="text-xl font-semibold text-white"
              >
                Delete this document?
              </h2>

              <p className="mt-2 break-words text-sm leading-6 text-slate-400">
                “{documentToDelete.originalName}” and its processed chunks will
                be permanently removed. This action cannot be undone.
              </p>

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDocumentToDelete(null)}
                  disabled={deleteDocument.isPending}
                  className="cursor-pointer rounded-lg border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => {
                    deleteDocument.mutate(documentToDelete.id, {
                      onSuccess: () => setDocumentToDelete(null),
                    });
                  }}
                  disabled={deleteDocument.isPending}
                  className="cursor-pointer rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleteDocument.isPending ? "Deleting…" : "Delete document"}
                </button>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </main>
  );
}
