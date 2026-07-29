import { RichTextCustomLeaf } from 'payload/types';
import React from 'react';
import { ChromePicker, ColorResult } from 'react-color';
import { Editor } from 'slate';
import { useSlate } from 'slate-react';
import './index.scss';

const Color: RichTextCustomLeaf = {
  name: 'color',
  Button,
  Leaf,
};

function Button() {
  const baseClass = 'rich-text-color-button';
  const [showPicker, setShowPicker] = React.useState(false);
  const editor = useSlate();
  const activeColor = getMark(editor);

  function handleChange(color: ColorResult) {
    if (hasMark(editor)) {
      Editor.removeMark(editor, 'color');
    }

    Editor.addMark(editor, 'color', color.hex);
  }

  return (
    <div className={`${baseClass}__wrapper`}>
      <button
        type="button"
        className={`rich-text__button ${baseClass}__element`}
        onClick={() => setShowPicker(true)}
      >
        <span
          className={!activeColor ? 'empty' : undefined}
          style={{ backgroundColor: activeColor }}
        />
      </button>
      {showPicker && (
        <div className={`${baseClass}-popup`}>
          <div
            className={`${baseClass}-popup__backdrop`}
            onClick={() => setShowPicker(false)}
          />
          <div className={`${baseClass}-popup__content`}>
            <ChromePicker
              color={activeColor || '#000'}
              onChange={handleChange}
            />
          </div>
        </div>
      )}
    </div>
  );
}

type LeafProps = React.PropsWithChildren<{
  attributes: any;
  children: React.ReactNode;
  leaf: Record<string, any>;
}>;

function Leaf({ attributes, children, leaf }: LeafProps) {
  return (
    <span {...attributes} style={{ color: leaf.color }}>
      {children}
    </span>
  );
}

function hasMark(editor: Editor) {
  return !!Editor.marks(editor)?.['color'];
}

function getMark(editor: Editor) {
  return Editor.marks(editor)?.['color'];
}

export default Color;
