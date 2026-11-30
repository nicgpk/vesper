// SPDX-License-Identifier: MIT
import {Component, lazy, Suspense, type ReactNode} from 'react';

const load = () => import('./DeferredEditorPreviews');
const Code = lazy(() => load().then(module => ({default: module.CodeEditorPreview})));
const RichText = lazy(() => load().then(module => ({default: module.RichTextPreview})));

class EditorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() {return {failed:true};}
  render() {
    return this.state.failed
      ? <p className="demo-result" role="alert">Couldn’t load the editor. Reload the page to try again.</p>
      : this.props.children;
  }
}

function EditorPreview({children}:{children:ReactNode}) {
  return <EditorBoundary><Suspense fallback={<p className="demo-result" role="status">Loading editor…</p>}>
    {children}
  </Suspense></EditorBoundary>;
}
export function CodeEditorPreview() {return <EditorPreview><Code /></EditorPreview>;}
export function RichTextPreview() {return <EditorPreview><RichText /></EditorPreview>;}

