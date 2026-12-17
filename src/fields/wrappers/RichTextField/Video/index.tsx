import { RichTextElement } from 'payload/dist/fields/config/types';
import { ReactEditor } from 'slate-react';
import Button from './Button';
import Element from './Element';

const Video: RichTextElement = {
  name: 'video',
  Button,
  Element,
  plugins: [withVideo],
};

function withVideo(incomingEditor: ReactEditor) {
  const editor = incomingEditor;
  const { isVoid } = editor;

  editor.isVoid = (element) =>
    'type' in element && element.type === 'video' ? true : isVoid(element);

  return editor;
}
export default Video;
