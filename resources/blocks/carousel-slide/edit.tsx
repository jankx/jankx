import { __ } from '@wordpress/i18n';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import ColorField from '../../shared/ui/ColorField';
import { Range, Select } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import type { CarouselSlideProps } from './types';

export default function Edit({ attributes, setAttributes, clientId }: CarouselSlideProps): JSX.Element {
  const {
    imageSize = 'cover',
    overlayColor = 'rgba(0,0,0,0.4)',
    overlayOpacity = 40
  } = attributes;

  const blockProps = useBlockProps({
    className: `carousel-slide embla__slide image-size-${imageSize} ${useBlockUi()}`.trim(),
    'data-image-size': imageSize
  });

  const innerBlocksProps = useInnerBlocksProps({
    className: 'carousel-slide__content'
  }, {
    templateLock: false
  });

  const opacity = overlayOpacity / 100;
  const overlayStyle: React.CSSProperties = {
    backgroundColor: overlayColor,
    opacity: opacity,
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    zIndex: 1
  };

  return (
    <>
      <Inspector>
        <Panel title={__('Image', 'jankx')} defaultOpen>
          <Select
            label={__('Fit', 'jankx')}
            value={imageSize}
            options={[
              { label: __('Cover', 'jankx'), value: 'cover' },
              { label: __('Contain', 'jankx'), value: 'contain' },
              { label: __('Fullwidth', 'jankx'), value: 'fullwidth' }
            ]}
            onChange={(val: string) => setAttributes({ imageSize: val as 'contain' | 'cover' | 'fullwidth' })}
            help={__('Cover fills the slide, Contain fits the whole image, Fullwidth stretches to the slide edges.', 'jankx')}
          />
        </Panel>

        <Panel title={__('Overlay', 'jankx')}>
          <ColorField
            label={__('Overlay color', 'jankx')}
            value={overlayColor}
            onChange={(value?: string) => setAttributes({ overlayColor: value || '' })}
          />
          <Range
            label={__('Overlay opacity', 'jankx')}
            value={overlayOpacity}
            onChange={(val: number | undefined) => setAttributes({ overlayOpacity: val ?? 40 })}
            min={0}
            max={100}
          />
        </Panel>
      </Inspector>
      <div {...blockProps}>
        <div className="carousel-slide__overlay" style={overlayStyle}></div>
        <div {...innerBlocksProps} />
      </div>
    </>
  );
}
