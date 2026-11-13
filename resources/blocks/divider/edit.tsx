import { useBlockProps } from '@wordpress/block-editor';
import { createElement } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Range, Select } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';

type Props = {
  attributes: {
    tagName?: 'hr' | 'div';
    thickness?: number;
    widthPercent?: number;
    lineAlign?: 'left' | 'center' | 'right';
  };
  setAttributes: (attrs: Partial<Props['attributes']>) => void;
};

export default function Edit({ attributes, setAttributes }: Props): JSX.Element {
  const { tagName = 'hr', thickness = 2, widthPercent = 50, lineAlign = 'center' } = attributes;
  const blockProps = useBlockProps({
    className: `${useBlockUi('jankx-divider')} align-${lineAlign}`,
    style: {
      ['--divider-thickness' as any]: `${thickness}px`,
      ['--divider-width' as any]: `${widthPercent}%`,
    } as React.CSSProperties,
  });
  return (
    <>
      <Inspector>
        <Panel title={__('Divider', 'jankx')} defaultOpen>
          <Range
            label={__('Thickness (px)', 'jankx')}
            value={thickness}
            onChange={(v?: number) => setAttributes({ thickness: v ?? 2 })}
            min={1}
            max={12}
            __nextHasNoMarginBottom
          />
          <Range
            label={__('Width (%)', 'jankx')}
            value={widthPercent}
            onChange={(v?: number) => setAttributes({ widthPercent: v ?? 50 })}
            min={10}
            max={100}
            __nextHasNoMarginBottom
          />
          <Select
            label={__('Alignment', 'jankx')}
            value={lineAlign}
            options={[
              { label: __('Left', 'jankx'), value: 'left' },
              { label: __('Center', 'jankx'), value: 'center' },
              { label: __('Right', 'jankx'), value: 'right' },
            ]}
            onChange={(v: 'left' | 'center' | 'right') => setAttributes({ lineAlign: v })}
            __nextHasNoMarginBottom
          />
        </Panel>
      </Inspector>
      {createElement(tagName, blockProps as any)}
    </>
  );
}