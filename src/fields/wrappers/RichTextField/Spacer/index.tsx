import { Modal, useModal } from '@faceless-ui/modal';
import {
  Button as PayloadButton,
  MinimalTemplate,
  X,
} from 'payload/components';
import { Form, Submit, Text } from 'payload/components/forms';
import { ElementButton } from 'payload/components/rich-text';
import { RichTextElement } from 'payload/dist/fields/config/types';
import React from 'react';
import { Transforms } from 'slate';
import { ReactEditor, useSlate } from 'slate-react';

import './index.scss';

const Spacer: RichTextElement = {
  name: 'spacer',
  Button,
  Element,
  plugins: [withSpacer],
};

function Button() {
  const editor = useSlate();

  return (
    <ElementButton
      format="spacer"
      tooltip="spacer"
      onClick={(e) => {
        e.preventDefault();

        const node = {
          type: 'spacer',
          value: 1,
          children: [{ text: '' }],
        };

        Transforms.insertNodes(editor, [
          node as any,
          { type: 'p', children: [{ text: '' }] },
        ]);
      }}
    >
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M13.79,10.21a1,1,0,0,0,1.42,0,1,1,0,0,0,0-1.42l-2.5-2.5a1,1,0,0,0-.33-.21,1,1,0,0,0-.76,0,1,1,0,0,0-.33.21l-2.5,2.5a1,1,0,0,0,1.42,1.42l.79-.8v5.18l-.79-.8a1,1,0,0,0-1.42,1.42l2.5,2.5a1,1,0,0,0,.33.21.94.94,0,0,0,.76,0,1,1,0,0,0,.33-.21l2.5-2.5a1,1,0,0,0-1.42-1.42l-.79.8V9.41ZM7,4H17a1,1,0,0,0,0-2H7A1,1,0,0,0,7,4ZM17,20H7a1,1,0,0,0,0,2H17a1,1,0,0,0,0-2Z"
          fill="currentColor"
        />
      </svg>
    </ElementButton>
  );
}

type ElementProps = React.PropsWithChildren<{
  attributes: any;
  element: any;
  children: React.ReactNode;
  path: string;
}>;

function Element({ path, attributes, element, children }: ElementProps) {
  const modalSlug = `${path}-add-video`;
  const baseClass = 'rich-text-spacer';
  const editor = useSlate();

  const { openModal, toggleModal } = useModal();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (open) openModal(modalSlug);
  }, [open, openModal, modalSlug]);

  const handleUpdateValue = React.useCallback(
    (_: any, data: any) => {
      updateValue(Number(data.value));
      toggleModal(modalSlug);
      setOpen(false);
    },
    [editor, toggleModal]
  );

  function updateValue(newValue: number) {
    const elementPath = ReactEditor.findPath(editor as any, element);

    Transforms.setNodes(editor, { type: 'spacer', value: newValue } as any, {
      at: elementPath,
    });
  }

  return (
    <React.Fragment>
      <div
        className={`${baseClass}__element`}
        {...attributes}
        style={{ paddingTop: element.value * 8 }}
        onClick={() => setOpen(true)}
      >
        {children}
      </div>
      {open && (
        <Modal slug={modalSlug} className={`${baseClass}__modal`}>
          <MinimalTemplate className={`${baseClass}__template`}>
            <header className={`${baseClass}__header`}>
              <PayloadButton
                buttonStyle="none"
                onClick={() => {
                  toggleModal(modalSlug);
                  setOpen(false);
                }}
              >
                <X />
              </PayloadButton>
            </header>
            <Form
              onSubmit={handleUpdateValue}
              initialData={{ value: element.value }}
            >
              <Text
                label="Spacing"
                name="value"
                validate={(value) =>
                  /\d*\.?\d*/.test(value) ? true : 'A number is expected'
                }
                required
              />
              <Submit>Update</Submit>
            </Form>
          </MinimalTemplate>
        </Modal>
      )}
    </React.Fragment>
  );
}

function withSpacer(incomingEditor: ReactEditor) {
  const editor = incomingEditor;

  const { isVoid } = editor;

  editor.isVoid = (element) =>
    'type' in element && element.type === 'spacer' ? true : isVoid(element);

  return editor;
}

export default Spacer;
