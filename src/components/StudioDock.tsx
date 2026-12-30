import { type RefObject } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Grid3x3,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { formatFileSize, formatTriangleCount } from '../utils/webgl';
import type { LightingPreset, ModelStats } from '../types/viewer';

// Fallback icon wrapper for Wireframe (using clean SVG grid cube to avoid missing import)
function BoxWireframeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" />
      <path d="M3 7l9 5 9-5" />
      <path d="M12 22V12" />
    </svg>
  );
}

interface StudioDockProps {
  stats: ModelStats;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onTriggerFilePicker: () => void;
  isLoading: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  isDraggingFile: boolean;
  dockExpanded: boolean;
  onToggleDock: () => void;
  lightingPreset: LightingPreset;
  onChangeLighting: (preset: LightingPreset) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  wireframe: boolean;
  onToggleWireframe: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  onResetCamera: () => void;
  animations: string[];
  activeAnimationIndex: number;
  onSelectAnimation: (index: number) => void;
  isPlayingAnimation: boolean;
  onTogglePlayAnimation: () => void;
  onRestoreShowcase?: () => void;
}

const LIGHTING_OPTIONS: { id: LightingPreset; label: string }[] = [
  { id: 'city', label: 'City' },
  { id: 'studio', label: 'Studio' },
  { id: 'dramatic', label: 'Dramatic' },
];

export function StudioDock({
  stats,
  fileInputRef,
  onFileChange,
  onTriggerFilePicker,
  isLoading,
  errorMessage,
  onDismissError,
  isDraggingFile,
  dockExpanded,
  onToggleDock,
  lightingPreset,
  onChangeLighting,
  autoRotate,
  onToggleAutoRotate,
  wireframe,
  onToggleWireframe,
  showGrid,
  onToggleGrid,
  onResetCamera,
  animations,
  activeAnimationIndex,
  onSelectAnimation,
  isPlayingAnimation,
  onTogglePlayAnimation,
  onRestoreShowcase,
}: StudioDockProps) {
  const hasAnimations = animations.length > 0;
  const dimsText = `${stats.dimensions.width} × ${stats.dimensions.height} × ${stats.dimensions.depth}`;
  const sizeText = formatFileSize(stats.fileSizeBytes);

  return (
    <>
      {/* Hidden native file input supporting .glb and .gltf */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        onChange={onFileChange}
        className="sr-only"
        aria-label="Select .GLB or .GLTF file"
      />

      {/* Top-Left Minimal Wordmark & Quiet File Metadata */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between px-6 py-5 sm:px-8 sm:py-6">
        <div className="pointer-events-auto flex flex-col gap-1">
          <h1 className="text-lg font-semibold tracking-tight text-neutral-100 whitespace-nowrap">
            GLB Studio Viewer
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-400">
            <span className="max-w-[200px] truncate text-neutral-200 sm:max-w-[280px]">
              {stats.name}
            </span>
            <span aria-hidden="true" className="text-neutral-600">
              ·
            </span>
            <span className="font-mono-tabular whitespace-nowrap">
              {stats.meshCount} {stats.meshCount === 1 ? 'mesh' : 'meshes'}
            </span>
            <span aria-hidden="true" className="text-neutral-600">
              ·
            </span>
            <span className="font-mono-tabular whitespace-nowrap">
              {formatTriangleCount(stats.triangleCount)} tris
            </span>
            <span aria-hidden="true" className="hidden text-neutral-600 sm:inline">
              ·
            </span>
            <span className="font-mono-tabular hidden whitespace-nowrap sm:inline">
              {dimsText}
            </span>
            {sizeText && (
              <>
                <span aria-hidden="true" className="hidden text-neutral-600 md:inline">
                  ·
                </span>
                <span className="font-mono-tabular hidden whitespace-nowrap md:inline">
                  {sizeText}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Subtle Top-Right Prominent Upload Shortcut when dock is collapsed */}
        {!dockExpanded && (
          <div className="pointer-events-auto">
            <button
              type="button"
              onClick={onTriggerFilePicker}
              disabled={isLoading}
              className="studio-focus inline-flex items-center gap-2 rounded-lg bg-[#e5a93c] px-4 py-2 text-xs font-semibold text-[#14120c] transition-colors hover:bg-[#efc062] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>Select .GLB File</span>
            </button>
          </div>
        )}
      </header>

      {/* Dismissible error notice */}
      {errorMessage && (
        <div
          role="alert"
          className="fixed top-20 left-1/2 z-30 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-lg border border-red-400/30 bg-[#26181a] px-4 py-2.5 text-sm text-red-100 shadow-lg"
        >
          <span className="truncate">{errorMessage}</span>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss error"
            className="studio-focus rounded p-1 text-red-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Drag-and-drop full-viewport feedback overlay */}
      {isDraggingFile && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-[#0d0f13]/85">
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[#e5a93c]/80 bg-[#171a21] px-10 py-8 text-center shadow-2xl">
            <Upload className="h-7 w-7 text-[#e5a93c]" />
            <p className="text-base font-medium text-neutral-100">
              Drop .GLB or .GLTF file to inspect
            </p>
            <p className="text-xs text-neutral-400">
              Camera centers automatically upon load
            </p>
          </div>
        </div>
      )}

      {/* Subtle loading indicator */}
      {isLoading && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
          <div className="flex items-center gap-3 rounded-lg border border-white/12 bg-[#16191f] px-5 py-3 text-sm font-medium text-neutral-100 shadow-xl">
            <Loader2 className="h-4 w-4 animate-spin text-[#e5a93c]" />
            <span>Loading 3D model…</span>
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-20 flex w-full max-w-[min(920px,94vw)] -translate-x-1/2 flex-col items-center gap-2">
        {/* Collapse / Expand toggle button attached above the dock */}
        <button
          type="button"
          onClick={onToggleDock}
          className="pointer-events-auto studio-focus inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#16191f] px-3 py-1 text-xs font-medium text-neutral-300 transition-colors hover:border-white/20 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          aria-expanded={dockExpanded}
          title="Toggle controls (H)"
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show Controls</span>
            </>
          )}
        </button>

        {/* Main solid dark control dock (no backdrop-filter over WebGL) */}
        <div
          className={`pointer-events-auto w-auto max-w-full overflow-x-auto rounded-xl border border-white/10 bg-[#16191f] px-3 py-2.5 shadow-2xl transition-all duration-200 ease-out ${
            dockExpanded
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-6 opacity-0 h-0 py-0 border-0 overflow-hidden'
          }`}
        >
          <div className="flex flex-nowrap items-center gap-2 sm:gap-2.5">
            {/* Primary Prominent File Loader CTA */}
            <button
              type="button"
              onClick={onTriggerFilePicker}
              disabled={isLoading}
              className="studio-focus inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#e5a93c] px-4 py-2 text-xs font-semibold text-[#14120c] transition-colors hover:bg-[#efc062] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>Select .GLB File</span>
            </button>

            <div className="h-6 w-px bg-white/10 shrink-0" aria-hidden="true" />

            {/* Reset View (auto-center) */}
            <button
              type="button"
              onClick={onResetCamera}
              className="studio-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-neutral-300 transition-colors hover:bg-white/8 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              title="Reset & center camera (R)"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Center</span>
            </button>

            {/* Auto-Rotate toggle */}
            <button
              type="button"
              onClick={onToggleAutoRotate}
              aria-pressed={autoRotate}
              className={`studio-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoRotate
                  ? 'bg-white/14 text-white'
                  : 'text-neutral-300 hover:bg-white/8 hover:text-white'
              }`}
              title="Toggle turntable rotation"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Orbit</span>
            </button>

            {/* Wireframe toggle */}
            <button
              type="button"
              onClick={onToggleWireframe}
              aria-pressed={wireframe}
              className={`studio-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                wireframe
                  ? 'bg-white/14 text-white'
                  : 'text-neutral-300 hover:bg-white/8 hover:text-white'
              }`}
              title="Toggle wireframe overlay (W)"
            >
              <BoxWireframeIcon className="h-3.5 w-3.5" />
              <span>Wire</span>
            </button>

            {/* Reference Grid toggle */}
            <button
              type="button"
              onClick={onToggleGrid}
              aria-pressed={showGrid}
              className={`studio-focus inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showGrid
                  ? 'bg-white/14 text-white'
                  : 'text-neutral-300 hover:bg-white/8 hover:text-white'
              }`}
              title="Toggle studio floor grid"
            >
              <Grid3x3 className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>

            <div className="h-6 w-px bg-white/10 shrink-0" aria-hidden="true" />

            {/* Lighting preset segmented control */}
            <div
              className="flex items-center gap-0.5 rounded-lg bg-[#0f1116] p-1 shrink-0"
              role="group"
              aria-label="Lighting preset"
            >
              {LIGHTING_OPTIONS.map((option) => {
                const active = lightingPreset === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onChangeLighting(option.id)}
                    aria-pressed={active}
                    className={`studio-focus rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#2a2f3a] text-white'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {/* Embedded GLTF animation controls (only visible when model has clips) */}
            {hasAnimations && (
              <>
                <div
                  className="h-6 w-px bg-white/10 shrink-0"
                  aria-hidden="true"
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onTogglePlayAnimation}
                    aria-label={
                      isPlayingAnimation ? 'Pause animation' : 'Play animation'
                    }
                    className="studio-focus inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-white/10 text-neutral-100 transition-colors hover:bg-white/16 cursor-pointer"
                    title="Play / Pause animation (Space)"
                  >
                    {isPlayingAnimation ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {animations.length > 1 && (
                    <select
                      value={activeAnimationIndex}
                      onChange={(e) =>
                        onSelectAnimation(Number(e.target.value))
                      }
                      aria-label="Animation clip"
                      className="studio-focus max-w-[130px] truncate rounded-lg border border-white/10 bg-[#0f1116] px-2.5 py-1.5 text-xs text-neutral-200 cursor-pointer"
                    >
                      {animations.map((clipName, idx) => (
                        <option key={`${clipName}-${idx}`} value={idx}>
                          {clipName || `Clip ${idx + 1}`}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </>
            )}

            {/* Quick restore showcase button when viewing a custom file */}
            {!stats.isDefaultShowcase && onRestoreShowcase && (
              <>
                <div
                  className="h-6 w-px bg-white/10 shrink-0"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={onRestoreShowcase}
                  className="studio-focus inline-flex min-h-[40px] items-center rounded-lg px-2.5 py-2 text-xs font-medium text-neutral-400 transition-colors hover:bg-white/8 hover:text-neutral-100 whitespace-nowrap shrink-0 cursor-pointer"
                  title="Return to default studio sculpture"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Subtle corner interaction hint on desktop */}
      {dockExpanded && (
        <div className="pointer-events-none fixed right-6 bottom-6 z-10 hidden text-[11px] text-neutral-500 xl:block">
          Drag to orbit · Scroll to zoom · Right-drag to pan
        </div>
      )}
    </>
  );
}
