import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Toggle, Range } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import './style.scss';
import './editor.scss';

type Attributes = {
  stickyEnabled: boolean;
  offsetTop: number;
};

registerBlockType('jankx/sticky-box', {
  edit: ({ attributes, setAttributes }: { attributes: Attributes; setAttributes: (a: Partial<Attributes>) => void }) => {
    const { stickyEnabled = true, offsetTop = 16 } = attributes;

    const blockProps = useBlockProps({
      className: `${useBlockUi('jankx-sticky-box')} ${stickyEnabled ? 'sticky-enabled' : ''}`.trim(),
      style: { ['--sticky-top' as any]: `${offsetTop}px` },
    });

    return (
      <>
        <Inspector>
          <Panel title={__('Sticky', 'jankx')} defaultOpen>
            <Toggle
              label={__('Stick this block on scroll', 'jankx')}
              checked={stickyEnabled}
              onChange={(value: boolean) => setAttributes({ stickyEnabled: value })}
            />
            {stickyEnabled && (
              <Range
                label={__('Offset from top (px)', 'jankx')}
                value={offsetTop}
                onChange={(value?: number) => setAttributes({ offsetTop: value ?? 16 })}
                min={0}
                max={200}
                help={__('Space kept between the block and the top of the viewport.', 'jankx')}
              />
            )}
          </Panel>
        </Inspector>
        <div {...blockProps}>
          <InnerBlocks />
        </div>
      </>
    );
  },
  save: () => <InnerBlocks.Content />,
});