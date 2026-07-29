import { ElementButton } from 'payload/components/rich-text';
import { RichTextElement } from 'payload/dist/fields/config/types';
import React from 'react';

import './index.scss';

const Caption: RichTextElement = {
  name: 'caption',
  Button,
  Element,
};

function Button() {
  const baseClass = 'rich-text-caption-button';

  return (
    <ElementButton format="caption" tooltip="caption">
      <span className={baseClass}>c</span>
    </ElementButton>
  );
}

type ElementProps = React.PropsWithChildren<{
  attributes: any;
  element: any;
  children: React.ReactNode;
}>;

function Element({ attributes, children }: ElementProps) {
  return <small {...attributes}>{children}</small>;
}

export default Caption;
