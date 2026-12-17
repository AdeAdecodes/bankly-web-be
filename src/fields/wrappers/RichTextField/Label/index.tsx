import { ElementButton } from 'payload/components/rich-text';
import { RichTextCustomElement } from 'payload/types';
import React from 'react';
import { ReactEditor } from 'slate-react';
import './index.scss';

const Label: RichTextCustomElement = {
  name: 'label',
  Button,
  Element,
  plugins: [withLabel],
};

function Button() {
  const baseClass = 'rich-text-label-button';

  return (
    <ElementButton format="label" tooltip="label">
      <span className={baseClass}>L</span>
    </ElementButton>
  );
}

type ElementProps = React.PropsWithChildren<{
  attributes: any;
  element: any;
  children: React.ReactNode;
}>;

function Element({ attributes, children }: ElementProps) {
  const baseClass = 'rich-text-label-element';

  return (
    <span {...attributes} className={baseClass}>
      {children}
    </span>
  );
}

function withLabel(incomingEditor: ReactEditor) {
  const editor = incomingEditor;

  if ('shouldBreakOutOnEnter' in editor) {
    const { shouldBreakOutOnEnter } = editor;

    editor.shouldBreakOutOnEnter = (element: any) =>
      element.type === 'label'
        ? true
        : (shouldBreakOutOnEnter as (el: any) => any)(element);
  }

  return editor;
}

export default Label;
