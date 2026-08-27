import { Block } from 'payload/types';
import ActionGroupBlock from './ActionGroupBlock';
import AlertBarBlock from './AlertBarBlock';
import ContactFormBlock from './ContactFormBlock';
import DownloadableAssetsBlock from './DownloadableAssetsBlock';
import ExpandableCardsBlock from './ExpandableCardsBlock';
import HeroSliderBlock from './HeroSliderBlock';
import HighCommissionerSectionBlock from './HighCommissionerSectionBlock';
import ItemGridBlock from './ItemGridBlock';
import MediaBlock from './MediaBlock';
import MediaContentBlock from './MediaContentBlock';
import MediaGridBlock from './MediaGridBlock';
import NewsGridBlock from './NewsGridBlock';
import PageHeroBlock from './PageHeroBlock';
import RichTextBlock from './RichTextBlock';
import ServiceGridBlock from './ServiceGridBlock';
import StaffGridBlock from './StaffGridBlock';
import StatsSectionBlock from './StatsSectionBlock';
import VideoGalleryBlock from './VideoGalleryBlock';

/** Blocks available in `Pages.layout`. Order = order shown in the admin picker. */
export function pageBlocks(): Block[] {
  return [
    HeroSliderBlock(),
    PageHeroBlock(),
    AlertBarBlock(),
    ServiceGridBlock(),
    HighCommissionerSectionBlock(),
    StatsSectionBlock(),
    VideoGalleryBlock(),
    NewsGridBlock(),
    StaffGridBlock(),
    RichTextBlock(),
    ContactFormBlock(),
    MediaContentBlock(),
    ItemGridBlock(),
    MediaBlock(),
    MediaGridBlock(),
    ExpandableCardsBlock(),
    DownloadableAssetsBlock(),
    ActionGroupBlock(),
  ];
}

/** Blocks editors can append below the structured content of a service page. */
export function serviceExtraBlocks(): Block[] {
  return [
    RichTextBlock(),
    AlertBarBlock(),
    MediaContentBlock(),
    ItemGridBlock(),
    ExpandableCardsBlock(),
    DownloadableAssetsBlock(),
    ActionGroupBlock(),
    MediaBlock(),
  ];
}
