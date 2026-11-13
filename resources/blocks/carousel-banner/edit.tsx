import { __ } from '@wordpress/i18n';
import { useBlockProps, MediaUpload, MediaUploadCheck, useInnerBlocksProps, InnerBlocks } from '@wordpress/block-editor';
import { Button, Placeholder } from '@wordpress/components';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import ColorField from '../../shared/ui/ColorField';
import { Range, Select, Text } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import type { CarouselBannerProps } from './types';

const BANNER_TEMPLATE: [string, Record<string, unknown>, [string, Record<string, unknown>][]?][] = [
  ['core/heading', { level: 2, placeholder: __('Tiêu đề slide...', 'jankx'), textAlign: 'center' }],
  ['core/paragraph', { placeholder: __('Mô tả ngắn cho slide này...', 'jankx'), align: 'center' }],
];

export default function Edit({ attributes, setAttributes }: CarouselBannerProps): JSX.Element {
  const {
    imageId,
    imageUrl,
    imageAlt,
    imageCaption,
    linkUrl,
    linkTarget,
    bannerStyle,
    overlayOpacity,
    overlayColor,
    textAlign,
    textPosition,
    showCaption,
    height = 0,
    imageSize = 'cover'
  } = attributes;

  const blockProps = useBlockProps({
    className: `embla__slide embla-banner embla-banner--${bannerStyle} text-${textAlign} text-position-${textPosition} image-size-${imageSize} ${useBlockUi()}`.trim()
  });

  const innerBlocksProps = useInnerBlocksProps(
    { className: 'embla-banner__overlay-content' },
    {
      template: BANNER_TEMPLATE,
      templateLock: false,
      renderAppender: InnerBlocks.ButtonBlockAppender,
    }
  );

  const onSelectImage = (media: any) => {
    setAttributes({
      imageId: media.id,
      imageUrl: media.url,
      imageAlt: media.alt || '',
      imageCaption: media.caption || ''
    });
  };

  const removeImage = () => {
    setAttributes({
      imageId: 0,
      imageUrl: '',
      imageAlt: '',
      imageCaption: ''
    });
  };

  const imageStyles: React.CSSProperties = imageUrl ? {
    backgroundImage: `url(${imageUrl})`,
    '--overlay-color': overlayColor,
    '--overlay-opacity': overlayOpacity,
    ...(imageSize === 'fullwidth'
      ? { backgroundSize: '100% 100%', backgroundPosition: 'center' }
      : imageSize === 'contain'
        ? { backgroundSize: 'contain' }
        : { backgroundSize: 'cover' }
    )
  } : {};

  return (
    <div {...blockProps}>
      <Inspector>
        <Panel title={__('Image', 'jankx')} defaultOpen>
          <MediaUploadCheck>
            <MediaUpload
              onSelect={onSelectImage}
              allowedTypes={['image']}
              value={imageId}
              render={({ open }) => (
                <Button
                  variant="secondary"
                  onClick={open}
                  style={{ width: '100%', marginBottom: '10px' }}
                >
                  {imageUrl ? __('Change image', 'jankx') : __('Select image', 'jankx')}
                </Button>
              )}
            />
          </MediaUploadCheck>

          {imageUrl && (
            <Button
              variant="link"
              isDestructive
              onClick={removeImage}
              style={{ width: '100%' }}
            >
              {__('Remove image', 'jankx')}
            </Button>
          )}

          {imageUrl && (
            <>
              <Select
                label={__('Fit', 'jankx')}
                value={imageSize}
                options={[
                  { label: __('Cover', 'jankx'), value: 'cover' },
                  { label: __('Contain', 'jankx'), value: 'contain' },
                  { label: __('Fullwidth', 'jankx'), value: 'fullwidth' }
                ]}
                onChange={(val: string) => setAttributes({ imageSize: val as 'contain' | 'cover' | 'fullwidth' })}
                help={__('Cover fills the banner, Contain fits the whole image, Fullwidth stretches to the edges.', 'jankx')}
              />

              <Text
                label={__('Alt text', 'jankx')}
                value={imageAlt}
                onChange={(val: string) => setAttributes({ imageAlt: val })}
                help={__('Describe the image for accessibility', 'jankx')}
              />
            </>
          )}
        </Panel>

        <Panel title={__('Link', 'jankx')}>
          <Text
            label={__('Link URL', 'jankx')}
            value={linkUrl}
            onChange={(val: string) => setAttributes({ linkUrl: val })}
            placeholder={__('https://example.com', 'jankx')}
            help={__('Optional link applied to the whole banner.', 'jankx')}
          />

          <Select
            label={__('Open in', 'jankx')}
            value={linkTarget}
            options={[
              { label: __('Same Window', 'jankx'), value: '_self' },
              { label: __('New Window', 'jankx'), value: '_blank' }
            ]}
            onChange={(val: string) => setAttributes({ linkTarget: val as '_self' | '_blank' })}
          />
        </Panel>

        <Panel title={__('Style', 'jankx')}>
          <Select
            label={__('Shape', 'jankx')}
            value={bannerStyle}
            options={[
              { label: __('Banner', 'jankx'), value: 'banner' },
              { label: __('Circles', 'jankx'), value: 'circles' },
              { label: __('Square', 'jankx'), value: 'square' }
            ]}
            onChange={(val: string) => setAttributes({ bannerStyle: val as 'banner' | 'circles' | 'square' })}
          />

          {bannerStyle === 'circles' && (
            <Range
              label={__('Height (px)', 'jankx')}
              value={height || 0}
              onChange={(val: number) => setAttributes({ height: val || 0 })}
              min={50}
              max={1000}
              step={10}
              help={__('Circle banners keep a 1:1 ratio, so width follows height.', 'jankx')}
            />
          )}

          <Select
            label={__('Content alignment', 'jankx')}
            value={textAlign}
            options={[
              { label: __('Left', 'jankx'), value: 'left' },
              { label: __('Center', 'jankx'), value: 'center' },
              { label: __('Right', 'jankx'), value: 'right' }
            ]}
            onChange={(val: string) => setAttributes({ textAlign: val as 'left' | 'center' | 'right' })}
          />

          <Select
            label={__('Content position', 'jankx')}
            value={textPosition}
            options={[
              { label: __('Top', 'jankx'), value: 'top' },
              { label: __('Middle', 'jankx'), value: 'middle' },
              { label: __('Bottom', 'jankx'), value: 'bottom' }
            ]}
            onChange={(val: string) => setAttributes({ textPosition: val as 'top' | 'middle' | 'bottom' })}
          />

          <Range
            label={__('Overlay opacity', 'jankx')}
            value={overlayOpacity}
            onChange={(val: number) => setAttributes({ overlayOpacity: val })}
            min={0}
            max={1}
            step={0.1}
            help={__('0 = no overlay, 1 = fully dark.', 'jankx')}
          />

          <ColorField
            label={__('Overlay color', 'jankx')}
            value={overlayColor}
            onChange={(value?: string) => setAttributes({ overlayColor: value || '' })}
          />
        </Panel>
      </Inspector>

      {/* Background image layer */}
      {imageUrl ? (
        <div
          className={`embla-banner__image image-size-${imageSize}`}
          style={imageStyles}
          aria-hidden="true"
        />
      ) : (
        <Placeholder
          icon="format-image"
          label={__('Carousel Banner', 'jankx')}
          instructions={__('Choose a background image in the sidebar.', 'jankx')}
          className="embla-banner__placeholder"
        >
          <MediaUploadCheck>
            <MediaUpload
              onSelect={onSelectImage}
              allowedTypes={['image']}
              value={imageId}
              render={({ open }) => (
                <Button variant="primary" onClick={open}>
                  {__('Select Image', 'jankx')}
                </Button>
              )}
            />
          </MediaUploadCheck>
        </Placeholder>
      )}

      {/* Dark overlay */}
      {imageUrl && overlayOpacity > 0 && (
        <div
          className="embla-banner__overlay"
          style={{
            backgroundColor: overlayColor,
            opacity: overlayOpacity
          }}
          aria-hidden="true"
        />
      )}

      {/* Inner blocks: heading, paragraph, search, buttons, etc. */}
      <div {...innerBlocksProps} />
    </div>
  );
}
