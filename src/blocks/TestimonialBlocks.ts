import { Block } from 'payload/types';
import PopulatableBlock from './PopulatableBlock';

function TestimonialBlocks(): Block {
  return PopulatableBlock({
    slug: 'testimonials-block',
    fields: [],
  });
}

export default TestimonialBlocks;
