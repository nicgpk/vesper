/* SPDX-License-Identifier: MIT */
import {useLayoutEffect, useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {Lightbox} from '@astryxdesign/core/Lightbox';
import {Overlay} from '@astryxdesign/core/Overlay';
import {Thumbnail} from '@astryxdesign/core/Thumbnail';
import {MediaTheme} from '@astryxdesign/core/theme';
import './scenic-media-study.css';

export const scenicFrames = [
  {asset: 'nature-ocean', caption: 'Coastal light', alt: 'Golden coastal cliffs above blue water and foaming waves', title: 'Coast'},
  {asset: 'dunes-ridge', caption: 'Dune ridge', alt: 'Wind-rippled dunes under a low sun', title: 'Dunes'},
  {asset: 'nature-forest', caption: 'Forest light', alt: 'Sunbeams through tall trees above green ferns', title: 'Forest'},
  {asset: 'nature-basalt', caption: 'Basalt coast', alt: 'Dark volcanic rock along a monochrome shore', title: 'Basalt'},
  {asset: 'nature-alpine', caption: 'Alpine peaks', alt: 'Mountain peaks and a lake in an alpine valley', title: 'Alpine'},
  {asset: 'nature-salt-flats', caption: 'Salt flats', alt: 'Pale salt flats stretching across a quiet basin', title: 'Salt flats'},
] as const;

function imageSource(asset: string, size?: number) {
  return './assets/' + asset + (size ? '-' + size : '') + '.webp';
}

const scenery = scenicFrames.map(({asset, alt, caption}) => ({
  src: imageSource(asset), alt, caption: <span className="sm-viewer-caption" tabIndex={-1}>{caption}</span>,
}));

type PreviewAttempt = { revision: number; status: 'failed' | 'retrying' | 'ready' };

export function MediaPreview() {
  const [viewer, setViewer] = useState({open: false, session: 0});
  const setOpen = (open: boolean) => setViewer(current => {
    if (current.open === open) return current;
    return {open, session: current.session + (open ? 1 : 0)};
  });
  const [index, setIndex] = useState(0);
  const [previewStatus, setPreviewStatus] = useState('');
  function selectFrame(next: number) {
    if (next !== index) {
      const nextStatus = previews[next]?.status;
      setPreviewStatus(nextStatus === 'failed' ? 'Preview unavailable' : nextStatus === 'retrying' ? 'Loading preview' : '');
    }
    setIndex(next);
  }
  const [previews, setPreviews] = useState<Partial<Record<number, PreviewAttempt>>>({});
  const selected = scenicFrames[index];
  const attempt = previews[index];
  const revision = attempt?.revision ?? 0;
  const retrying = attempt?.status === 'retrying';
  const failed = attempt?.status === 'failed';
  const previewRef = useRef<HTMLImageElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const previousRetryFocus = useRef<number | null>(null);
  const source = (size: number) => imageSource(selected.asset, size) +
    (revision ? `?preview-retry=${revision}` : '');
  function settlePreview(element: HTMLImageElement, status: 'failed' | 'ready') {
    // A queued image event can arrive after selecting a different scene.
    if (element !== previewRef.current) return;
    if (status === 'ready' && !retrying) return;
    const restoreFocus = status === 'ready' && document.activeElement === retryRef.current;
    setPreviewStatus(status === 'failed' ? 'Preview unavailable' : restoreFocus ? '' : 'Preview ready');
    if (restoreFocus) {
      previousRetryFocus.current = index;
    }
    setPreviews(current => {
      if ((current[index]?.revision ?? 0) !== revision) return current;
      return {...current, [index]: {revision, status}};
    });
  }
  useLayoutEffect(() => {
    if (previousRetryFocus.current === null) return;
    const targetIndex = previousRetryFocus.current;
    previousRetryFocus.current = null;
    // The successful preview replaces the focused retry action. Do not take
    // focus back if the visitor has already moved to another control.
    if (targetIndex === index && attempt?.status === 'ready' &&
        document.activeElement === document.body) {
      openRef.current?.focus({preventScroll: true});
    }
  }, [attempt, index]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const focusCaptionAt = useRef<number | null>(null);
  function changeFrame(nextIndex: number) {
    const dialog = dialogRef.current;
    const actions = dialog?.querySelectorAll<HTMLButtonElement>(':scope > div:first-child > button');
    const boundaryButton = nextIndex === 0 ? actions?.[1]
      : nextIndex === scenery.length - 1 ? actions?.[2] : undefined;
    // Native disabled buttons lose focus as soon as they reach either end.
    if (boundaryButton && document.activeElement === boundaryButton) {
      focusCaptionAt.current = nextIndex;
    }
    selectFrame(nextIndex);
  }
  useLayoutEffect(() => {
    if (!viewer.open) {
      focusCaptionAt.current = null;
      return;
    }
    if (focusCaptionAt.current === null) return;
    const targetIndex = focusCaptionAt.current;
    focusCaptionAt.current = null;
    if (index === targetIndex) {
      dialogRef.current?.querySelector<HTMLElement>('.sm-viewer-caption')?.focus({preventScroll: true});
    }
  }, [index, viewer.open]);
  return (
    <section className="sm-study" aria-label="Scenery gallery">
      <span className="sm-preview-status" role="status" aria-atomic="true">{previewStatus}</span>
      <Overlay className="sm-frame" position="bottom" align="start" content={
        <MediaTheme mode="dark">
          <div className="sm-overlay">
            <div className="sm-caption" role="status" aria-atomic="true">
              <strong>{selected.caption}</strong>
              <span>{index + 1} of {scenery.length}</span>
            </div>
            <Button ref={openRef} label="Open full size" aria-label={`Open full size: ${selected.title}`} onClick={() => setOpen(true)} />
          </div>
        </MediaTheme>
      }>
        <div className="sm-image">
          {!failed && <img key={selected.asset + ':' + revision} ref={previewRef}
              src={source(384)} srcSet={source(384) + ' 384w, ' + source(768) + ' 768w'}
              sizes="(max-width: 640px) calc(100vw - 92px), 586px"
              alt={selected.alt} width="768" height="512" loading={retrying ? 'eager' : 'lazy'}
              decoding="async" onLoad={event => settlePreview(event.currentTarget, 'ready')}
              onError={event => settlePreview(event.currentTarget, 'failed')} />}
          {(failed || retrying) && <div className="sm-unavailable">
            <span>{retrying ? 'Loading preview' : 'Preview unavailable'}</span>
            <button type="button" className="sm-retry" ref={retryRef} aria-disabled={retrying || undefined}
              onClick={() => {
                if (!failed) return;
                setPreviewStatus('Loading preview');
                setPreviews(current => {
                  const currentAttempt = current[index];
                  if (currentAttempt?.status !== 'failed') return current;
                  return {...current, [index]: {revision: currentAttempt.revision + 1, status: 'retrying'}};
                });
              }}>Retry preview</button>
          </div>}
        </div>
      </Overlay>
      <div className="sm-contact" role="group" aria-label="Choose a scene">
        {scenicFrames.map((scene, position) => (
          <div className="sm-contact-item" key={scene.asset}
            data-current={index === position ? '' : undefined}>
            <div className="sm-thumbnail" aria-hidden="true">
              <Thumbnail className="sm-thumb-image" src={imageSource(scene.asset, 112)}
                aria-label={scene.title} />
              {index === position && <span className="sm-current"><Icon icon="check" size="xsm" /></span>}
            </div>
            <button className="sm-thumb-control" type="button"
              aria-pressed={index === position} onClick={() => selectFrame(position)}>
              {scene.title}
            </button>
          </div>
        ))}
      </div>
      {/* Mount on first open only; retain the native dialog after close for focus restoration. */}
      {viewer.session > 0 && <Lightbox key={viewer.session} className="sm-lightbox" ref={dialogRef}
        isOpen={viewer.open} onOpenChange={setOpen} hasZoom
        media={scenery} index={index} onIndexChange={changeFrame} />}
    </section>
  );
}
