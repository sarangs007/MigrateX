import { useCallback, useEffect, useRef, useState } from 'react';
import type JSZip from 'jszip';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardPaste,
  ChevronDown,
  ChevronRight,
  Clock3,
  Code2,
  Eye,
  File,
  FileCode2,
  Files,
  Folder,
  FolderOpen,
  FolderUp,
  History,
  LoaderCircle,
  LogOut,
  Pencil,
  RefreshCw,
  Sparkles,
  UploadCloud,
  XCircle,
} from 'lucide-react';
import {
  ApiError,
  MAX_MIGRATION_SOURCE_CHARS,
  createMigration,
  getMigrationById,
  getMigrationHistory,
  getMigrationStatusMeta,
  getStoredToken,
  type MigrationRecord,
  type MigrationSummary,
  type User,
} from '../lib/api';
import { MigrationResultsPanel } from '../components/MigrationResultsPanel';

interface TreeNode {
  name: string;
  path: string;
  kind: 'directory' | 'file';
  children?: TreeNode[];
}

interface PreviewData {
  projectId: string;
  path: string;
  source: string | null;
  error?: string;
}

interface ProjectFile {
  size: number;
  readText: () => Promise<string>;
  isPasted?: boolean;
}

interface RecentProject {
  id: string;
  name: string;
  files: Map<string, ProjectFile>;
  tree: TreeNode[];
  fileCount: number;
  uploadedAt: Date;
}

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const MAX_ARCHIVE_BYTES = 100 * 1024 * 1024;
const MAX_PROJECT_BYTES = 100 * 1024 * 1024;
const MAX_ENTRY_BYTES = 20 * 1024 * 1024;
const MAX_ENTRIES = 2_000;
const MAX_PREVIEW_BYTES = 1024 * 1024;
const SUPPORTED_SOURCE_EXTENSIONS = new Set([
  '.java', '.xml', '.properties', '.json', '.yaml', '.yml', '.txt', '.md',
  '.py', '.js', '.jsx', '.ts', '.tsx', '.html', '.css', '.scss', '.sh',
  '.bat', '.feature', '.gradle', '.kts', '.kt', '.rb', '.go', '.cs',
]);

function isSafeArchivePath(name: string): boolean {
  const normalized = name.replace(/\\/g, '/');
  return (
    normalized.length > 0 &&
    !normalized.startsWith('/') &&
    !/^[a-z]:/i.test(normalized) &&
    !normalized.includes('\0') &&
    !normalized.split('/').some((part) => part === '..' || part === '.')
  );
}

function buildTree(entries: Array<{ path: string; dir: boolean }>): { tree: TreeNode[]; fileCount: number } {
  const root: TreeNode = { name: '', path: '', kind: 'directory', children: [] };
  let fileCount = 0;

  for (const entry of entries) {
    if (!isSafeArchivePath(entry.path)) {
      throw new Error(`The project contains an unsafe path: ${entry.path}`);
    }

    const segments = entry.path.replace(/\\/g, '/').split('/').filter(Boolean);
    if (segments.length === 0) continue;

    let parent = root;
    for (let index = 0; index < segments.length; index += 1) {
      const segment = segments[index];
      const path = [...segments.slice(0, index), segment].join('/');
      const isLast = index === segments.length - 1;
      const kind = isLast && !entry.dir ? 'file' : 'directory';
      let node = parent.children?.find((child) => child.name === segment);

      if (!node) {
        node = { name: segment, path, kind, children: kind === 'directory' ? [] : undefined };
        parent.children?.push(node);
      } else if (node.kind !== kind && isLast) {
        throw new Error(`The ZIP contains conflicting entries for ${path}.`);
      } else if (node.kind === 'file' && !isLast) {
        throw new Error(`The project contains a file where a folder is required: ${path}`);
      }
      parent = node;
    }

    if (!entry.dir) fileCount += 1;
  }

  const sortTree = (nodes: TreeNode[]) => {
    nodes.sort((left, right) => {
      if (left.kind !== right.kind) return left.kind === 'directory' ? -1 : 1;
      return left.name.localeCompare(right.name);
    });
    for (const node of nodes) {
      if (node.children) sortTree(node.children);
    }
  };
  sortTree(root.children ?? []);
  return { tree: root.children ?? [], fileCount };
}

function getExtension(path: string): string {
  const name = path.split('/').pop() ?? '';
  const suffix = name.lastIndexOf('.');
  return suffix > 0 ? name.slice(suffix).toLowerCase() : '';
}

function FileTreeNode({
  node,
  depth,
  selectedPath,
  onSelect,
}: {
  node: TreeNode;
  depth: number;
  selectedPath: string;
  onSelect: (path: string) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(depth === 0);
  const isDirectory = node.kind === 'directory';
  const isSelected = selectedPath === node.path;

  return (
    <div>
      <button
        type="button"
        title={node.path}
        onClick={() => (isDirectory ? setIsExpanded((expanded) => !expanded) : onSelect(node.path))}
        className={`flex w-full items-center gap-2 rounded-lg py-2 pr-2 text-left text-sm transition-colors ${
          isSelected
            ? 'bg-[#62F5B1]/10 text-[#62F5B1]'
            : 'text-[#A9B8B5] hover:bg-white/5 hover:text-[#F5F7F6]'
        }`}
        style={{ paddingLeft: `${12 + depth * 14}px` }}
      >
        {isDirectory ? (
          <>
            {isExpanded ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
            {isExpanded ? <FolderOpen className="h-4 w-4 shrink-0 text-[#62F5B1]" /> : <Folder className="h-4 w-4 shrink-0 text-[#62F5B1]" />}
          </>
        ) : (
          <>
            <span className="w-3.5 shrink-0" />
            {SUPPORTED_SOURCE_EXTENSIONS.has(getExtension(node.name)) ? (
              <FileCode2 className="h-4 w-4 shrink-0 text-[#77d9c3]" />
            ) : (
              <File className="h-4 w-4 shrink-0 text-[#586b67]" />
            )}
          </>
        )}
        <span className="truncate">{node.name}</span>
      </button>
      {isDirectory && isExpanded && node.children?.map((child) => (
        <FileTreeNode
          key={child.path}
          node={child}
          depth={depth + 1}
          selectedPath={selectedPath}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const zipInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Paste Code modal state
  const [isPasteOpen, setIsPasteOpen] = useState(false);
  const [pasteFileName, setPasteFileName] = useState('SeleniumTest.java');
  const [pastedCode, setPastedCode] = useState('');
  const [pasteError, setPasteError] = useState('');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  // Local project inspection state
  const [projects, setProjects] = useState<RecentProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState('');
  const [selectedPath, setSelectedPath] = useState('');
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Migration execution state (separate from project upload state)
  const [isMigrating, setIsMigrating] = useState(false);
  const [migratingFileName, setMigratingFileName] = useState('');
  const [activeMigration, setActiveMigration] = useState<MigrationRecord | null>(null);
  const [migrationError, setMigrationError] = useState('');
  const [isMigrationAuthError, setIsMigrationAuthError] = useState(false);

  // Migration history state (persisted in MongoDB, distinct from Recent Projects)
  const [migrationHistory, setMigrationHistory] = useState<MigrationSummary[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(() => Boolean(getStoredToken()));
  const [historyError, setHistoryError] = useState('');
  const [isHistoryAuthError, setIsHistoryAuthError] = useState(false);
  const [loadingHistoryId, setLoadingHistoryId] = useState<string | null>(null);

  const activeProject = projects.find((project) => project.id === activeProjectId);

  const scrollToResults = () => {
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const fetchMigrationHistory = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setHistoryError('Your session is missing or has expired. Please log in again.');
      setIsHistoryAuthError(true);
      return;
    }

    setIsLoadingHistory(true);
    setHistoryError('');
    setIsHistoryAuthError(false);

    try {
      const items = await getMigrationHistory(token);
      setMigrationHistory(items);
    } catch (error: unknown) {
      const isAuth = error instanceof ApiError && error.status === 401;
      setIsHistoryAuthError(isAuth);
      setHistoryError(
        error instanceof Error ? error.message : 'Unable to load migration history.',
      );
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      return () => {
        active = false;
      };
    }

    getMigrationHistory(token)
      .then((items) => {
        if (!active) return;
        setMigrationHistory(items);
        setHistoryError('');
        setIsHistoryAuthError(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const isAuth = error instanceof ApiError && error.status === 401;
        setIsHistoryAuthError(isAuth);
        setHistoryError(
          error instanceof Error ? error.message : 'Unable to load migration history.',
        );
      })
      .finally(() => {
        if (active) setIsLoadingHistory(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const runMigration = async (
    fileName: string,
    sourceCode: string,
  ): Promise<{ ok: boolean; error?: string }> => {
    const trimmedFileName = fileName.trim();
    if (!trimmedFileName) {
      const message = 'Please enter a Java filename before migrating.';
      setMigrationError(message);
      setIsMigrationAuthError(false);
      scrollToResults();
      return { ok: false, error: message };
    }
    if (!sourceCode.trim()) {
      const message = 'Please provide Selenium Java source code before migrating.';
      setMigrationError(message);
      setIsMigrationAuthError(false);
      scrollToResults();
      return { ok: false, error: message };
    }
    if (getExtension(trimmedFileName) !== '.java') {
      const message = 'Only Java (.java) files can be migrated to Playwright Java.';
      setMigrationError(message);
      setIsMigrationAuthError(false);
      scrollToResults();
      return { ok: false, error: message };
    }
    if (sourceCode.length > MAX_MIGRATION_SOURCE_CHARS) {
      const message = `Source code exceeds the ${MAX_MIGRATION_SOURCE_CHARS.toLocaleString()} character migration limit.`;
      setMigrationError(message);
      setIsMigrationAuthError(false);
      scrollToResults();
      return { ok: false, error: message };
    }

    const token = getStoredToken();
    if (!token) {
      const message = 'Your session is missing or has expired. Please log in again.';
      setMigrationError(message);
      setIsMigrationAuthError(true);
      scrollToResults();
      return { ok: false, error: message };
    }

    setIsMigrating(true);
    setMigratingFileName(trimmedFileName);
    setMigrationError('');
    setIsMigrationAuthError(false);
    scrollToResults();

    try {
      const response = await createMigration(token, {
        fileName: trimmedFileName,
        sourceCode,
      });
      setActiveMigration(response.migration);
      void fetchMigrationHistory();
      return { ok: true };
    } catch (error: unknown) {
      const isAuth = error instanceof ApiError && error.status === 401;
      const message =
        error instanceof Error
          ? error.message
          : 'Migration failed due to an unexpected error.';
      setIsMigrationAuthError(isAuth);
      setMigrationError(message);
      return { ok: false, error: message };
    } finally {
      setIsMigrating(false);
      setMigratingFileName('');
    }
  };

  const handleOpenHistoryItem = async (id: string) => {
    const token = getStoredToken();
    if (!token) {
      setMigrationError('Your session is missing or has expired. Please log in again.');
      setIsMigrationAuthError(true);
      scrollToResults();
      return;
    }

    setLoadingHistoryId(id);
    setMigrationError('');
    setIsMigrationAuthError(false);

    try {
      const record = await getMigrationById(token, id);
      setActiveMigration(record);
      scrollToResults();
    } catch (error: unknown) {
      const isAuth = error instanceof ApiError && error.status === 401;
      setIsMigrationAuthError(isAuth);
      setMigrationError(
        error instanceof Error ? error.message : 'Unable to load the selected migration record.',
      );
      scrollToResults();
    } finally {
      setLoadingHistoryId(null);
    }
  };

  const createProject = (
    name: string,
    files: Map<string, ProjectFile>,
    entries: Array<{ path: string; dir: boolean }>,
    initialSelectedPath = '',
  ) => {
    const { tree, fileCount } = buildTree(entries);
    if (fileCount === 0) {
      throw new Error('This project does not contain any files.');
    }
    const project: RecentProject = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name,
      files,
      tree,
      fileCount,
      uploadedAt: new Date(),
    };
    setProjects((current) => [project, ...current]);
    setActiveProjectId(project.id);
    setSelectedPath(initialSelectedPath);
    return project;
  };

  const inspectZip = async (file: File) => {
    setUploadError('');
    setIsUploading(true);

    try {
      if (!file.name.toLowerCase().endsWith('.zip')) {
        throw new Error('Choose a ZIP archive containing your Java Selenium project.');
      }
      if (file.size === 0 || file.size > MAX_ARCHIVE_BYTES) {
        throw new Error('ZIP files must be larger than 0 bytes and no more than 100 MB.');
      }

      const { default: JSZipLibrary } = await import('jszip');
      const zip = await JSZipLibrary.loadAsync(file, { createFolders: false });
      const entries = Object.values(zip.files);
      if (entries.length > MAX_ENTRIES) {
        throw new Error(`The ZIP contains too many entries. The limit is ${MAX_ENTRIES}.`);
      }

      let totalUncompressedBytes = 0;
      const files = new Map<string, ProjectFile>();
      for (const entry of entries) {
        const archiveName = entry.unsafeOriginalName ?? entry.name;
        if (!isSafeArchivePath(archiveName) || !isSafeArchivePath(entry.name)) {
          throw new Error(`The ZIP contains an unsafe path: ${archiveName}`);
        }
        if (
          typeof entry.unixPermissions === 'number' &&
          (entry.unixPermissions & 0o170000) === 0o120000
        ) {
          throw new Error(`The ZIP contains a symbolic link: ${archiveName}`);
        }
        if (entry.dir) continue;
        const internalEntry = entry as JSZip.JSZipObject & {
          _data?: { uncompressedSize?: number };
        };
        const uncompressedSize = internalEntry._data?.uncompressedSize;
        if (typeof uncompressedSize !== 'number' || !Number.isFinite(uncompressedSize)) {
          throw new Error(`Could not validate the uncompressed size of ${entry.name}.`);
        }
        if (uncompressedSize > MAX_ENTRY_BYTES) {
          throw new Error(`${entry.name} exceeds the 20 MB per-file limit.`);
        }
        if (files.has(entry.name)) {
          throw new Error(`The ZIP contains duplicate file paths: ${entry.name}`);
        }
        totalUncompressedBytes += uncompressedSize;
        if (totalUncompressedBytes > MAX_PROJECT_BYTES) {
          throw new Error('The expanded project exceeds the 100 MB size limit.');
        }
        files.set(entry.name, {
          size: uncompressedSize,
          readText: () => entry.async('string'),
        });
      }

      createProject(
        file.name.replace(/\.zip$/i, ''),
        files,
        entries.map((entry) => ({ path: entry.name, dir: entry.dir })),
      );
    } catch (error) {
      console.error('Unable to inspect the uploaded project ZIP:', error);
      setUploadError(error instanceof Error ? error.message : 'Unable to read this ZIP archive.');
    } finally {
      setIsUploading(false);
    }
  };

  const inspectFolder = (selectedFiles: FileList | null) => {
    setUploadError('');
    setIsUploading(true);
    try {
      const files = Array.from(selectedFiles ?? []);
      if (files.length === 0) {
        throw new Error('Choose a project folder that contains files.');
      }
      if (files.length > MAX_ENTRIES) {
        throw new Error(`The project contains too many files. The limit is ${MAX_ENTRIES}.`);
      }

      let totalBytes = 0;
      const projectFiles = new Map<string, ProjectFile>();
      const entries: Array<{ path: string; dir: boolean }> = [];
      let projectName = '';
      for (const file of files) {
        const relativePath = file.webkitRelativePath.replace(/\\/g, '/');
        if (!relativePath || !isSafeArchivePath(relativePath)) {
          throw new Error(`The selected folder contains an unsafe path: ${relativePath || file.name}`);
        }
        const [rootFolder, ...relativeSegments] = relativePath.split('/');
        if (!projectName) projectName = rootFolder;
        if (rootFolder !== projectName || relativeSegments.length === 0) {
          throw new Error('Select one project folder at a time.');
        }
        const path = relativeSegments.join('/');
        if (file.size > MAX_ENTRY_BYTES) {
          throw new Error(`${file.name} exceeds the 20 MB per-file limit.`);
        }
        totalBytes += file.size;
        if (totalBytes > MAX_PROJECT_BYTES) {
          throw new Error('The project folder exceeds the 100 MB total size limit.');
        }
        if (projectFiles.has(path)) {
          throw new Error(`The project contains duplicate file paths: ${path}`);
        }
        projectFiles.set(path, { size: file.size, readText: () => file.text() });
        entries.push({ path, dir: false });
      }

      createProject(projectName || 'Project folder', projectFiles, entries);
    } catch (error) {
      console.error('Unable to inspect the selected project folder:', error);
      setUploadError(error instanceof Error ? error.message : 'Unable to read this project folder.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleZipSelection = (file?: File) => {
    if (file) void inspectZip(file);
    if (zipInputRef.current) zipInputRef.current.value = '';
  };

  const validateAndSavePastedFile = (): { fileName: string; code: string } | null => {
    setPasteError('');
    const fileName = pasteFileName.trim();
    const codeSize = new TextEncoder().encode(pastedCode).length;

    if (!fileName) {
      setPasteError('Enter a filename with an extension, such as SeleniumTest.java.');
      return null;
    }
    if (!/^[\w.-]+\.[a-z0-9]+$/i.test(fileName) || fileName.startsWith('.')) {
      setPasteError('Enter a simple filename with an extension, such as SeleniumTest.java.');
      return null;
    }
    if (!SUPPORTED_SOURCE_EXTENSIONS.has(getExtension(fileName))) {
      setPasteError('Use a supported source extension, such as .java, .py, .js, or .ts.');
      return null;
    }
    if (!pastedCode.trim()) {
      setPasteError('Paste some source code before adding it.');
      return null;
    }
    if (codeSize > MAX_PREVIEW_BYTES) {
      setPasteError('Pasted code must be no larger than 1 MB to fit in the source preview.');
      return null;
    }

    const code = pastedCode;
    const projectFile: ProjectFile = {
      size: codeSize,
      readText: async () => code,
      isPasted: true,
    };

    if (editingProjectId) {
      const { tree, fileCount } = buildTree([{ path: fileName, dir: false }]);
      setProjects((current) =>
        current.map((project) =>
          project.id === editingProjectId
            ? {
                ...project,
                name: fileName.replace(/\.[^.]+$/, ''),
                files: new Map([[fileName, projectFile]]),
                tree,
                fileCount,
                uploadedAt: new Date(),
              }
            : project,
        ),
      );
      setActiveProjectId(editingProjectId);
      setSelectedPath(fileName);
      setPreviewData({ projectId: editingProjectId, path: fileName, source: code });
    } else {
      const created = createProject(
        fileName.replace(/\.[^.]+$/, ''),
        new Map([[fileName, projectFile]]),
        [{ path: fileName, dir: false }],
        fileName,
      );
      setEditingProjectId(created.id);
      setPreviewData({ projectId: created.id, path: fileName, source: code });
    }

    return { fileName, code };
  };

  const closePasteModal = () => {
    setIsPasteOpen(false);
    setEditingProjectId(null);
    setPasteError('');
  };

  const openNewPasteModal = () => {
    setEditingProjectId(null);
    setPasteFileName('SeleniumTest.java');
    setPastedCode('');
    setPasteError('');
    setIsPasteOpen(true);
  };

  const openEditPastedModal = (fileName: string, currentSource: string, projectId: string) => {
    setEditingProjectId(projectId);
    setPasteFileName(fileName);
    setPastedCode(currentSource);
    setPasteError('');
    setIsPasteOpen(true);
  };

  const handlePasteCode = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = validateAndSavePastedFile();
    if (!saved) return;

    setIsPasteOpen(false);
    setEditingProjectId(null);
    setPastedCode('');
    setPasteFileName('SeleniumTest.java');
  };

  const handleMigrateFromPasteModal = async () => {
    setPasteError('');
    const fileName = pasteFileName.trim();
    if (!fileName) {
      setPasteError('Enter a Java filename before migrating.');
      return;
    }
    if (getExtension(fileName) !== '.java') {
      setPasteError('Only Java (.java) files can be migrated to Playwright Java.');
      return;
    }
    if (!pastedCode.trim()) {
      setPasteError('Paste some Selenium Java source code before migrating.');
      return;
    }
    if (pastedCode.length > MAX_MIGRATION_SOURCE_CHARS) {
      setPasteError(
        `Source code exceeds the ${MAX_MIGRATION_SOURCE_CHARS.toLocaleString()} character migration limit.`,
      );
      return;
    }

    const token = getStoredToken();
    if (!token) {
      setPasteError('Your session is missing or has expired. Please log in again.');
      setIsMigrationAuthError(true);
      return;
    }

    const saved = validateAndSavePastedFile();
    if (!saved) return;

    const outcome = await runMigration(saved.fileName, saved.code);
    if (outcome.ok) {
      setIsPasteOpen(false);
      setEditingProjectId(null);
      setPastedCode('');
      setPasteFileName('SeleniumTest.java');
    } else {
      setPasteError(outcome.error || 'Migration failed. Please try again.');
    }
  };

  const handleMigrateSelectedFile = async () => {
    if (!selectedPath || !activeProject) {
      setMigrationError('Select a Java file from the project tree before migrating.');
      setIsMigrationAuthError(false);
      scrollToResults();
      return;
    }
    if (getExtension(selectedPath) !== '.java') {
      setMigrationError('Only Java (.java) files can be migrated to Playwright Java.');
      setIsMigrationAuthError(false);
      scrollToResults();
      return;
    }
    const projectFile = activeProject.files.get(selectedPath);
    if (!projectFile) {
      setMigrationError('The selected file is not available in the current project.');
      setIsMigrationAuthError(false);
      scrollToResults();
      return;
    }

    let fileSource: string;
    try {
      fileSource = await projectFile.readText();
    } catch {
      setMigrationError('Unable to read the selected file source code.');
      setIsMigrationAuthError(false);
      scrollToResults();
      return;
    }

    const fileName = selectedPath.split('/').pop() ?? selectedPath;
    await runMigration(fileName, fileSource);
  };

  useEffect(() => {
    let isCurrent = true;
    if (!selectedPath || !activeProject || !SUPPORTED_SOURCE_EXTENSIONS.has(getExtension(selectedPath))) {
      return () => {
        isCurrent = false;
      };
    }

    const projectFile = activeProject.files.get(selectedPath);
    if (!projectFile || projectFile.size > MAX_PREVIEW_BYTES) {
      return () => {
        isCurrent = false;
      };
    }

    projectFile.readText()
      .then((contents) => {
        if (!isCurrent) return;
        const containsBinaryControls = Array.from(contents).some((character) => {
          const code = character.charCodeAt(0);
          return (code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31);
        });
        if (containsBinaryControls) {
          setPreviewData({
            projectId: activeProject.id,
            path: selectedPath,
            source: null,
            error: 'This appears to be a binary file and cannot be previewed as source.',
          });
          return;
        }
        setPreviewData({ projectId: activeProject.id, path: selectedPath, source: contents });
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        console.error(`Unable to preview ${selectedPath}:`, error);
        setPreviewData({
          projectId: activeProject.id,
          path: selectedPath,
          source: null,
          error: 'The selected file could not be decoded.',
        });
      });

    return () => {
      isCurrent = false;
    };
  }, [activeProject, selectedPath]);
  const selectedEntry = selectedPath ? activeProject?.files.get(selectedPath) : null;
  const matchingPreview =
    previewData &&
    previewData.projectId === activeProject?.id &&
    previewData.path === selectedPath
      ? previewData
      : null;
  const source = matchingPreview?.source ?? null;
  const isSelectedJavaFile = Boolean(selectedPath && getExtension(selectedPath) === '.java');
  const isSelectedPasted = Boolean(selectedEntry?.isPasted);
  const previewMessage = !selectedPath
    ? 'Choose a file in the project tree to inspect its source.'
    : !activeProject || !selectedEntry
    ? 'This file is not available in the selected project.'
      : !SUPPORTED_SOURCE_EXTENSIONS.has(getExtension(selectedPath))
        ? 'This file type is not supported for source preview.'
        : (selectedEntry?.size ?? 0) > MAX_PREVIEW_BYTES
          ? 'This source file is larger than the 1 MB preview limit.'
          : matchingPreview
            ? matchingPreview.error ?? ''
            : 'Loading source...';

  return (
    <>
    <main className="min-h-screen bg-[#020B0A] text-[#F5F7F6]">
      <header className="border-b border-[rgba(98,245,177,0.16)] bg-[#061513]/90">
        <div className="mx-auto flex max-w-[1720px] items-center justify-between px-6 py-5 sm:px-10">
          <a href="#" className="flex items-center gap-3" aria-label="MigrateX dashboard">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#62F5B1]/40 bg-[#071C18] text-xl font-black text-[#62F5B1] shadow-[0_0_18px_rgba(98,245,177,0.14)]">
              M
            </div>
            <div>
              <div className="text-xl font-bold">Migrate<span className="text-neon-gradient">X</span></div>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A9B8B5]">Project workspace</div>
            </div>
          </a>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-base font-semibold">{user.name}</div>
              <div className="text-sm text-[#A9B8B5]">{user.email}</div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#62F5B1]/30 bg-[#0b2621] text-base font-bold text-[#62F5B1]">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 rounded-xl border border-[rgba(98,245,177,0.25)] px-4 py-2.5 text-sm font-semibold text-[#A9B8B5] transition-colors hover:border-[#62F5B1] hover:text-[#62F5B1]"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1720px] px-6 py-10 sm:px-10">
        <section className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="mb-3 font-mono text-sm uppercase tracking-[0.2em] text-[#62F5B1]">Migration workspace</p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Welcome, {user.name.split(' ')[0]}</h1>
            <p className="mt-3 max-w-3xl text-base text-[#A9B8B5]">
            Upload a Selenium project ZIP or select its folder to explore the structure and inspect source files.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[rgba(98,245,177,0.18)] bg-[#071C18]/70 px-5 py-4 text-sm text-[#A9B8B5]">
            <Check className="h-5 w-5 shrink-0 text-[#62F5B1]" />
            <span>Project files stay local; only the file you migrate is sent.</span>
          </div>
        </section>

        <section
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleZipSelection(event.dataTransfer.files[0]);
          }}
          className="mb-8 rounded-2xl border border-dashed border-[rgba(98,245,177,0.38)] bg-[#071C18]/70 p-7 sm:p-9"
        >
          <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#62F5B1]/30 bg-[#020B0A] text-[#62F5B1]">
                  {isUploading ? <LoaderCircle className="h-8 w-8 animate-spin" /> : <UploadCloud className="h-8 w-8" />}
              </div>
              <div>
                <h2 className="text-xl font-semibold">Upload a Selenium project</h2>
                <p className="mt-2 text-sm text-[#A9B8B5]">
                  Drop a ZIP, select an archive, or choose a project folder. Maximum project size: 100 MB.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <input
                ref={zipInputRef}
                type="file"
                accept=".zip,application/zip"
                className="hidden"
                onChange={(event) => handleZipSelection(event.target.files?.[0])}
              />
              <input
                ref={folderInputRef}
                type="file"
                {...{ webkitdirectory: '', directory: '' }}
                multiple
                className="hidden"
                onChange={(event) => {
                  inspectFolder(event.target.files);
                  event.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={isUploading}
                onClick={() => zipInputRef.current?.click()}
                className="neon-button flex min-w-44 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold disabled:cursor-wait disabled:opacity-60"
              >
                {isUploading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                {isUploading ? 'Inspecting...' : 'Select ZIP file'}
              </button>
              <button
                type="button"
                disabled={isUploading}
                onClick={() => folderInputRef.current?.click()}
                className="flex min-w-44 items-center justify-center gap-2 rounded-xl border border-[rgba(98,245,177,0.35)] bg-[#020B0A] px-6 py-3.5 text-base font-semibold text-[#62F5B1] transition-colors hover:bg-[#0b2621] disabled:cursor-wait disabled:opacity-60"
              >
                <FolderUp className="h-4 w-4" />
                Select project folder
              </button>
              <button
                type="button"
                onClick={openNewPasteModal}
                className="flex min-w-44 items-center justify-center gap-2 rounded-xl border border-[rgba(98,245,177,0.22)] bg-[#071C18] px-6 py-3.5 text-base font-semibold text-[#F5F7F6] transition-colors hover:border-[#62F5B1] hover:text-[#62F5B1]"
              >
                <ClipboardPaste className="h-4 w-4" />
                Paste code
              </button>
            </div>
          </div>
          {uploadError && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-950/30 px-4 py-3 text-sm text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {uploadError}
            </p>
          )}
        </section>

        <div className="grid gap-7 xl:grid-cols-[minmax(280px,0.85fr)_minmax(0,2fr)_minmax(270px,0.8fr)]">
          <section className="min-h-[560px] overflow-hidden rounded-2xl border border-[rgba(98,245,177,0.2)] bg-[#061513]/80">
            <div className="flex items-center justify-between border-b border-white/5 px-5 py-5">
              <div className="flex items-center gap-2.5 text-base font-semibold">
                <Folder className="h-5 w-5 text-[#62F5B1]" />
                Project files
              </div>
              {activeProject && <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-[#A9B8B5]">{activeProject.fileCount} files</span>}
            </div>
            <div className="max-h-[720px] overflow-auto p-3">
              {activeProject ? (
                <>
                  <div className="mb-1 truncate px-3 py-2 text-sm font-semibold text-[#62F5B1]" title={activeProject.name}>
                    {activeProject.name}
                  </div>
                  {activeProject.tree.map((node) => (
                    <FileTreeNode
                      key={node.path}
                      node={node}
                      depth={0}
                      selectedPath={selectedPath}
                      onSelect={setSelectedPath}
                    />
                  ))}
                </>
              ) : (
                <div className="flex h-72 flex-col items-center justify-center px-6 text-center">
                  <Files className="mb-4 h-10 w-10 text-[#586b67]" />
                  <p className="text-base font-medium text-[#A9B8B5]">No project loaded</p>
                  <p className="mt-2 text-sm text-[#586b67]">Upload a ZIP or project folder to see its structure.</p>
                </div>
              )}
            </div>
          </section>

          <section className="min-h-[560px] overflow-hidden rounded-2xl border border-[rgba(98,245,177,0.2)] bg-[#061513]/80">
            <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-3 border-b border-white/5 px-5 py-4">
              <div className="flex min-w-0 items-center gap-2.5 text-base font-semibold">
                <Code2 className="h-5 w-5 shrink-0 text-[#62F5B1]" />
                <span className="shrink-0">Source preview</span>
                {selectedPath && <span className="truncate font-mono text-sm font-normal text-[#A9B8B5]" title={selectedPath}>/ {selectedPath}</span>}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {source !== null && (
                  <span className="shrink-0 font-mono text-xs text-[#586b67]">{source.split('\n').length} lines</span>
                )}
                {source !== null && isSelectedPasted && activeProject && (
                  <button
                    type="button"
                    onClick={() => openEditPastedModal(selectedPath, source, activeProject.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(98,245,177,0.25)] bg-[#020B0A] px-3 py-1.5 text-xs font-semibold text-[#A9B8B5] transition-colors hover:border-[#62F5B1] hover:text-[#62F5B1]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                )}
                {source !== null && isSelectedJavaFile && (
                  <button
                    type="button"
                    disabled={isMigrating}
                    onClick={() => void handleMigrateSelectedFile()}
                    className="neon-button inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold sm:text-sm disabled:cursor-wait disabled:opacity-60"
                  >
                    {isMigrating ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    {isMigrating ? 'Migrating...' : 'Migrate to Playwright'}
                  </button>
                )}
              </div>
            </div>
            {source !== null ? (
              <pre className="max-h-[720px] overflow-auto p-6 font-mono text-sm leading-7 text-[#d0e1dc]">
                <code>{source}</code>
              </pre>
            ) : (
              <div className="flex min-h-[480px] flex-col items-center justify-center px-8 text-center">
                <Code2 className="mb-4 h-11 w-11 text-[#586b67]" />
                <p className="text-base text-[#A9B8B5]">{previewMessage}</p>
              </div>
            )}
          </section>

          <aside className="min-h-[560px] overflow-hidden rounded-2xl border border-[rgba(98,245,177,0.2)] bg-[#061513]/80">
            <div className="border-b border-white/5 px-5 py-5">
              <div className="flex items-center gap-2.5 text-base font-semibold">
                <Clock3 className="h-5 w-5 text-[#62F5B1]" />
                Recent projects
              </div>
              <p className="mt-1.5 text-sm text-[#586b67]">Available for this session</p>
            </div>
            <div className="space-y-3 p-4">
              {projects.length > 0 ? projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setActiveProjectId(project.id);
                    setSelectedPath('');
                  }}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    project.id === activeProjectId
                      ? 'border-[#62F5B1]/40 bg-[#62F5B1]/[0.06]'
                      : 'border-white/5 bg-[#020B0A]/40 hover:border-white/15'
                  }`}
                >
                  <span className="block truncate text-sm font-semibold text-[#F5F7F6]">{project.name}</span>
                  <span className="mt-1.5 flex items-center justify-between text-xs text-[#A9B8B5]">
                    <span>{project.fileCount} files</span>
                    <span>{project.uploadedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </span>
                </button>
              )) : (
                <p className="px-3 py-10 text-center text-sm text-[#586b67]">Uploaded projects will appear here.</p>
              )}
            </div>
          </aside>
        </div>

        <div ref={resultsRef} className="scroll-mt-6">
          <MigrationResultsPanel
            migration={activeMigration}
            isMigrating={isMigrating}
            migratingFileName={migratingFileName}
            error={migrationError}
            isAuthError={isMigrationAuthError}
            onRelogin={onLogout}
            onDismiss={() => {
              setActiveMigration(null);
              setMigrationError('');
              setIsMigrationAuthError(false);
            }}
            onDismissError={() => {
              setMigrationError('');
              setIsMigrationAuthError(false);
            }}
          />
        </div>

        <section
          aria-label="Migration history"
          className="mt-8 overflow-hidden rounded-2xl border border-[rgba(98,245,177,0.2)] bg-[#061513]/80"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 px-6 py-5">
            <div>
              <div className="flex items-center gap-2.5 text-base font-semibold">
                <History className="h-5 w-5 text-[#62F5B1]" />
                Migration history
                {migrationHistory.length > 0 && (
                  <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-normal text-[#A9B8B5]">
                    {migrationHistory.length}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[#586b67]">
                Saved migrations stored in MongoDB for your account (separate from local Recent projects)
              </p>
            </div>
            <button
              type="button"
              disabled={isLoadingHistory}
              onClick={() => void fetchMigrationHistory()}
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(98,245,177,0.22)] bg-[#020B0A] px-3.5 py-2 text-xs font-semibold text-[#A9B8B5] transition-colors hover:border-[#62F5B1] hover:text-[#62F5B1] disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingHistory ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {historyError && (
            <div
              role="alert"
              className="mx-6 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/30 bg-red-950/30 px-4 py-3 text-sm text-red-200"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{historyError}</span>
              </div>
              {isHistoryAuthError && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-lg border border-red-300/40 bg-red-900/40 px-3 py-1.5 text-xs font-semibold text-red-100 hover:bg-red-900/60"
                >
                  Log in again
                </button>
              )}
            </div>
          )}

          <div className="p-4 sm:p-6">
            {isLoadingHistory && migrationHistory.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#A9B8B5]">
                <LoaderCircle className="h-4 w-4 animate-spin text-[#62F5B1]" />
                Loading migration history...
              </div>
            ) : migrationHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/5 font-mono text-[11px] uppercase tracking-wider text-[#586b67]">
                      <th className="px-3 py-2.5">File name</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Mappings / Warnings</th>
                      <th className="px-3 py-2.5">Migrated at</th>
                      <th className="px-3 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {migrationHistory.map((item) => {
                      const meta = getMigrationStatusMeta(item.status, item.warningsCount);
                      const isActive = activeMigration?.id === item.id;
                      const isOpening = loadingHistoryId === item.id;
                      return (
                        <tr
                          key={item.id}
                          className={`transition-colors ${
                            isActive ? 'bg-[#62F5B1]/[0.05]' : 'hover:bg-white/[0.02]'
                          }`}
                        >
                          <td className="px-3 py-3 font-mono text-xs text-[#F5F7F6] sm:text-sm">
                            {item.fileName}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${meta.badgeClass}`}
                            >
                              {item.status === 'failed' ? (
                                <XCircle className="h-3 w-3" />
                              ) : meta.needsReview ? (
                                <AlertTriangle className="h-3 w-3" />
                              ) : (
                                <CheckCircle2 className="h-3 w-3" />
                              )}
                              {item.status === 'partial' ? 'partial (review)' : item.status}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-xs text-[#A9B8B5]">
                            {item.mappingsCount} mapping{item.mappingsCount === 1 ? '' : 's'}
                            {item.warningsCount > 0 && (
                              <span className="ml-2 text-amber-300">
                                · {item.warningsCount} warning{item.warningsCount === 1 ? '' : 's'}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-3 text-xs text-[#A9B8B5]">
                            {new Date(item.createdAt).toLocaleString()}
                          </td>
                          <td className="px-3 py-3 text-right">
                            <button
                              type="button"
                              disabled={isOpening}
                              onClick={() => void handleOpenHistoryItem(item.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(98,245,177,0.22)] bg-[#020B0A] px-3 py-1.5 text-xs font-semibold text-[#62F5B1] transition-colors hover:bg-[#0b2621] disabled:cursor-wait disabled:opacity-60"
                            >
                              {isOpening ? (
                                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" />
                              )}
                              View result
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-[#586b67]">
                No migrations saved yet. Select a Java file and click Migrate to Playwright to get started.
              </p>
            )}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-[#586b67]">
          Project files are inspected locally in your browser and are not uploaded automatically. Only the selected Java file is sent to the server when you explicitly click Migrate to Playwright.
        </p>
      </div>
    </main>
    {isPasteOpen && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#020B0A]/85 p-4 backdrop-blur-md"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isMigrating) closePasteModal();
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="paste-code-title"
          className="w-full max-w-3xl rounded-2xl border border-[rgba(98,245,177,0.3)] bg-[#071C18] p-6 shadow-[0_25px_60px_rgba(2,11,10,0.95)] sm:p-8"
        >
          <div className="mb-6">
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.18em] text-[#62F5B1]">
              {editingProjectId ? 'Edit pasted file' : 'Quick source preview'}
            </p>
            <h2 id="paste-code-title" className="text-2xl font-bold">
              {editingProjectId ? 'Edit source code' : 'Paste source code'}
            </h2>
            <p className="mt-2 text-sm text-[#A9B8B5]">
              Add a Selenium Java snippet to your local project tree, edit it anytime, or send this file directly to the migration backend.
            </p>
          </div>
          <form onSubmit={handlePasteCode} className="space-y-4">
            <div>
              <label htmlFor="paste-file-name" className="mb-2 block text-sm font-medium text-[#A9B8B5]">
                File name
              </label>
              <input
                id="paste-file-name"
                value={pasteFileName}
                onChange={(event) => setPasteFileName(event.target.value)}
                maxLength={100}
                required
                className="w-full rounded-xl border border-[rgba(98,245,177,0.22)] bg-[#020B0A] px-4 py-3 text-sm text-[#F5F7F6] focus:border-[#62F5B1] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="paste-source-code" className="mb-2 block text-sm font-medium text-[#A9B8B5]">
                Source code
              </label>
              <textarea
                id="paste-source-code"
                value={pastedCode}
                onChange={(event) => setPastedCode(event.target.value)}
                placeholder="Paste your Selenium Java source here..."
                required
                spellCheck={false}
                className="min-h-[320px] w-full resize-y rounded-xl border border-[rgba(98,245,177,0.22)] bg-[#020B0A] p-4 font-mono text-sm leading-6 text-[#d0e1dc] placeholder:text-[#586b67] focus:border-[#62F5B1] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#586b67]">
                <span>
                  {pastedCode.length.toLocaleString()} / {MAX_MIGRATION_SOURCE_CHARS.toLocaleString()} chars (migration limit)
                </span>
                <span>
                  {new TextEncoder().encode(pastedCode).length.toLocaleString()} / 1,048,576 bytes
                </span>
              </div>
            </div>
            {pasteError && (
              <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-950/30 px-4 py-3 text-sm text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{pasteError}</span>
              </p>
            )}
            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <button
                type="button"
                disabled={isMigrating}
                onClick={closePasteModal}
                className="rounded-xl border border-[rgba(98,245,177,0.25)] px-5 py-3 text-sm font-semibold text-[#A9B8B5] hover:text-[#F5F7F6] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isMigrating}
                className="flex items-center justify-center gap-2 rounded-xl border border-[rgba(98,245,177,0.35)] bg-[#020B0A] px-5 py-3 text-sm font-semibold text-[#62F5B1] transition-colors hover:bg-[#0b2621] disabled:opacity-60"
              >
                <ClipboardPaste className="h-4 w-4" />
                {editingProjectId ? 'Save changes' : 'Add to project'}
              </button>
              <button
                type="button"
                disabled={isMigrating}
                onClick={() => void handleMigrateFromPasteModal()}
                className="neon-button flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold disabled:cursor-wait disabled:opacity-60"
              >
                {isMigrating ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {isMigrating ? 'Migrating...' : 'Migrate to Playwright'}
              </button>
            </div>
          </form>
        </section>
      </div>
    )}
    </>
  );
}
