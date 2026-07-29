import { Modal, useModal } from '@faceless-ui/modal';
import { Button, MinimalTemplate, X } from 'payload/components';
import { Form, Select, Submit, Text } from 'payload/components/forms';
import { ElementButton } from 'payload/components/rich-text';
import React from 'react';
import { Transforms } from 'slate';
import { ReactEditor, useSlate } from 'slate-react';
import VideoIcon from '../Icon';

import './index.scss';

const baseClass = 'rich-text-video-button';

type VideoButtonProps = { path: string };

type Value = {
  id: string;
  source: string;
};

function VideoButton({ path }: VideoButtonProps) {
  const { openModal, toggleModal } = useModal();
  const editor = useSlate();
  const [renderModal, setRenderModal] = React.useState(false);
  const modalSlug = `${path}-add-video`;

  React.useEffect(() => {
    if (renderModal) openModal(modalSlug);
  }, [renderModal, openModal, modalSlug]);

  const handleAddVideo = React.useCallback(
    (_: any, value: Value) => {
      insertVideo(editor as any, value);
      toggleModal(modalSlug);
      setRenderModal(false);
    },
    [editor, toggleModal]
  );

  return (
    <React.Fragment>
      <ElementButton
        className={baseClass}
        format="video"
        onClick={(e) => {
          e.preventDefault();
          setRenderModal(true);
        }}
      >
        <VideoIcon />
      </ElementButton>
      {renderModal && (
        <Modal slug={modalSlug} className={`${baseClass}__modal`}>
          <MinimalTemplate className={`${baseClass}__template`}>
            <header className={`${baseClass}__header`}>
              <h3>Add Video</h3>
              <Button
                buttonStyle="none"
                onClick={() => {
                  toggleModal(modalSlug);
                  setRenderModal(false);
                }}
              >
                <X />
              </Button>
            </header>
            <Form onSubmit={handleAddVideo} initialData={{ source: 'youtube' }}>
              <Select
                required
                label="Video Source"
                options={[
                  { label: 'YouTube', value: 'youtube' },
                  { label: 'Vimeo', value: 'vimeo' },
                ]}
                name="source"
              />
              <Text label="ID" required name="id" />
              <Submit>Add video</Submit>
            </Form>
          </MinimalTemplate>
        </Modal>
      )}
    </React.Fragment>
  );
}

function insertVideo(editor: ReactEditor, value: Value) {
  const text = { text: ' ' };

  const video = {
    type: 'video',
    value,
    children: [text],
  };

  const nodes = [video, { type: 'p', children: [{ text: '' }] }];

  // if (editor.blurSelection) {
  //   Transforms.select(editor, editor.blurSelection);
  // }

  Transforms.insertNodes(editor, nodes);
  ReactEditor.focus(editor);
}

export default VideoButton;
