import { UploadField as UploadFieldType } from 'payload/types';

export type UploadFieldConfig = Omit<UploadFieldType, 'type'>;

function UploadField(config: UploadFieldConfig): UploadFieldType {
  return {
    type: 'upload',
    ...config,
  };
}

export default UploadField;
