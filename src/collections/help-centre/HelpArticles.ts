import payload from 'payload';
import { AfterChangeHook } from 'payload/dist/collections/config/types';
import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import PageLayoutField from '../../fields/PageLayoutField';
import SlugField from '../../fields/SlugField';
import GroupField from '../../fields/wrappers/GroupField';
import RelationshipField from '../../fields/wrappers/RelationshipField';
import RichTextField from '../../fields/wrappers/RichTextField';
import TextField from '../../fields/wrappers/TextField';

const HelpArticles: CollectionConfig = {
  slug: 'help-articles',
  admin: {
    useAsTitle: 'title',
    group: 'Help Centre',
    defaultColumns: ['title', 'slug', 'author', 'createdAt'],
    enableRichTextRelationship: true,
  },
  defaultSort: 'createdAt',
  versions: {
    // drafts: true,
  },
  access: {
    create: isAdmin,
    read: () => true,
    readVersions: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    PageLayoutField(),
    RelationshipField({ name: 'topic', relationTo: 'help-topics' }),
    TextField({ name: 'title', required: true }),
    SlugField({ refField: 'title' }),
    TextField({ name: 'summary', multiline: true }),
    RelationshipField({ name: 'author', relationTo: 'users' }),
    RichTextField({ name: 'content' }),
    GroupField({
      name: 'meta',
      fields: [
        TextField({
          name: 'helpfulCount',
          defaultValue: '0',
          admin: { readOnly: true },
        }),
        TextField({
          name: 'unhelpfulCount',
          defaultValue: '0',
          admin: { readOnly: true },
        }),
        TextField({
          name: 'viewCount',
          defaultValue: '0',
          admin: { readOnly: true },
        }),
      ],
    }),
  ],
  hooks: {
    afterChange: [
      (args) =>
        handleTopicAnswerCountHook(args.operation, args.doc, args.previousDoc),
    ],
    afterDelete: [(args) => handleTopicAnswerCountHook('delete', args.doc)],
  },
  endpoints: [
    {
      path: '/:id/reactions',
      method: 'post',
      handler: async (req, res) => {
        try {
          await handleReaction(req.params.id, req.body.reaction);
          res.status(200).send({ message: 'Reaction submitted' });
        } catch (e) {
          res.status(400).send({ message: e.message });
        }
      },
    },
    {
      path: '/:id/views',
      method: 'post',
      handler: async (req, res) => {
        try {
          await handleViews(req.params.id);
          res.status(200).send({});
        } catch (e) {
          res.status(400).send({ message: e.message });
        }
      },
    },
  ],
};

async function handleTopicAnswerCountHook(
  operation: 'create' | 'update' | 'delete',
  doc: any,
  previousDoc?: any
) {
  const prevTopic = await resolveTopic(previousDoc?.topic);
  const currentTopic = await resolveTopic(doc.topic);
  const topicChanged = prevTopic?.id !== currentTopic?.id;

  if (
    operation === 'delete' ||
    (prevTopic && topicChanged && Number(prevTopic.meta?.answerCount) > 0)
  ) {
    await payload.update({
      collection: 'help-topics',
      id: operation === 'delete' ? currentTopic.id : prevTopic.id,
      data: {
        meta: {
          answerCount: String(incrementValue(prevTopic.meta?.answerCount, -1)),
        },
      },
    });
  }

  const canPerformAction =
    currentTopic &&
    ((operation === 'update' && topicChanged) || operation === 'create');

  if (canPerformAction) {
    await payload.update({
      collection: 'help-topics',
      id: currentTopic.id,
      data: {
        meta: {
          answerCount: String(incrementValue(currentTopic.meta?.answerCount)),
        },
      },
    });
  }
}

async function handleReaction(articleId: string, reaction: string) {
  const reactionCountKey = (function () {
    switch (reaction) {
      case 'helpful':
        return 'helpfulCount';
      case 'unhelpful':
        return 'unhelpfulCount';
      default:
        throw new Error('Reaction not supported');
    }
  })();

  await incrementArticleMeta(articleId, reactionCountKey);
}

async function handleViews(articleId: string) {
  await incrementArticleMeta(articleId, 'viewCount');
}

async function incrementArticleMeta(
  articleId: string,
  metaKey: string,
  increment = 1
) {
  const article = await payload.findByID({
    collection: 'help-articles',
    id: articleId,
    depth: 1,
  });

  if (!article) {
    throw new Error('Article does not exist');
  }

  await payload.update({
    collection: 'help-articles',
    id: article.id,
    data: {
      meta: {
        [metaKey]: String(incrementValue(article.meta?.[metaKey], increment)),
      },
    },
  });

  const topic = article.topic as Exclude<typeof article.topic, string>;

  if (topic) {
    await payload.update({
      collection: 'help-topics',
      id: topic.id,
      data: {
        meta: {
          [metaKey]: String(incrementValue(topic.meta?.[metaKey], increment)),
        },
      },
    });
  }
}

function incrementValue(value: any, increment = 1) {
  return Number(value || 0) + increment;
}

async function resolveTopic(topic: any) {
  if (typeof topic === 'string') {
    return payload.findByID({
      collection: 'help-topics',
      id: topic,
    });
  }

  return topic;
}

export default HelpArticles;
