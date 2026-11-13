import { __ } from '@wordpress/i18n';
import { useBlockProps, useInnerBlocksProps, InnerBlocks } from '@wordpress/block-editor';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Range, Select, Toggle } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import type { TestimonialsProps, LayoutType } from './types';

export default function Edit({ attributes, setAttributes }: TestimonialsProps): JSX.Element {
  const {
    asSlide,
    layout,
    slidesPerView,
    spaceBetween,
    loop,
    autoplay,
    autoplayDelay,
    navigation,
    pagination,
    height,
    minHeight,
    className,
  } = attributes;

  const updateLayout = (val: LayoutType) => {
    setAttributes({
      layout: val,
      asSlide: val === 'carousel' || val === 'banner',
    });
  };

  const blockProps = useBlockProps({
    className: `jankx-testimonials-editor ${useBlockUi()} ${className || ''}`.trim(),
    style: {
      '--swiper-height': `${height}px`,
      '--swiper-min-height': `${minHeight}px`,
    } as React.CSSProperties,
  });

  const innerBlocksProps = useInnerBlocksProps(
    { className: layout === 'carousel' || layout === 'banner' ? 'swiper-wrapper' : 'testimonials-wrapper' },
    {
      allowedBlocks: ['jankx/testimonial'],
      templateLock: false,
      orientation: 'horizontal',
      renderAppender: () => <InnerBlocks.ButtonBlockAppender />
    }
  );

  return (
    <div {...blockProps}>
      <Inspector>
        <Panel title={__('Layout', 'jankx')} defaultOpen>
          <Select
            label={__('Layout', 'jankx')}
            value={layout || 'default'}
            options={[
              { label: 'Default', value: 'default' },
              { label: 'Grid', value: 'grid' },
              { label: 'List', value: 'list' },
              { label: 'Carousel', value: 'carousel' },
              { label: 'Banner', value: 'banner' },
            ]}
            onChange={(v: LayoutType) => updateLayout(v)}
          />
          {(layout === 'carousel' || layout === 'banner') && (
            <>
              <Range
                label={__('Slides per view', 'jankx')}
                value={slidesPerView || 1}
                min={1}
                max={6}
                onChange={(v: number) => setAttributes({ slidesPerView: v })}
              />
              <Range
                label={__('Space between', 'jankx')}
                value={spaceBetween || 30}
                min={0}
                max={100}
                onChange={(v: number) => setAttributes({ spaceBetween: v })}
              />
              <Toggle
                label={__('Loop', 'jankx')}
                checked={!!loop}
                onChange={(v: boolean) => setAttributes({ loop: v })}
              />
              <Toggle
                label={__('Autoplay', 'jankx')}
                checked={!!autoplay}
                onChange={(v: boolean) => setAttributes({ autoplay: v })}
              />
              {autoplay && (
                <Range
                  label={__('Autoplay delay (ms)', 'jankx')}
                  value={autoplayDelay || 3000}
                  min={1000}
                  max={10000}
                  step={500}
                  onChange={(v: number) => setAttributes({ autoplayDelay: v })}
                />
              )}
              <Toggle
                label={__('Navigation', 'jankx')}
                checked={navigation !== false}
                onChange={(v: boolean) => setAttributes({ navigation: v })}
              />
              <Toggle
                label={__('Pagination', 'jankx')}
                checked={pagination !== false}
                onChange={(v: boolean) => setAttributes({ pagination: v })}
              />
            </>
          )}
          <Range
            label={__('Height (px)', 'jankx')}
            value={height || 50}
            min={50}
            max={1000}
            step={50}
            onChange={(v: number) => setAttributes({ height: v })}
          />
          <Range
            label={__('Min height (px)', 'jankx')}
            value={minHeight || 50}
            min={50}
            max={600}
            step={50}
            onChange={(v: number) => setAttributes({ minHeight: v })}
          />
        </Panel>
      </Inspector>

      {(layout === 'carousel' || layout === 'banner') ? (
        <div className="swiper">
          <div {...innerBlocksProps} />
          {navigation && (
            <>
              <div className="swiper-button-prev"></div>
              <div className="swiper-button-next"></div>
            </>
          )}
          {pagination && <div className="swiper-pagination"></div>}
        </div>
      ) : (
        <div {...innerBlocksProps} />
      )}
    </div>
  );
}
