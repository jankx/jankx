import { useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { useEffect, useRef, useState } from '@wordpress/element';
import Inspector from '../../shared/ui/Inspector';
import Panel from '../../shared/ui/Panel';
import { Text, Range } from '../../shared/ui/controls';
import useBlockUi from '../../shared/ui/useBlockUi';
import { formatIndex, resolveIndex, watchDocument } from './utils';

type Attributes = {
    start?: number;
    padStart?: number;
    prefix?: string;
    suffix?: string;
};

type Props = {
    attributes: Attributes;
    setAttributes: (attrs: Partial<Attributes>) => void;
};

export default function Edit({ attributes, setAttributes }: Props): JSX.Element {
    const { start = 1, padStart = 0, prefix = '', suffix = '' } = attributes;
    const ref = useRef<HTMLDivElement | null>(null);
    const [position, setPosition] = useState({ index: 0, total: 1, inLoop: false });

    useEffect(() => {
        const sync = () => {
            const next = resolveIndex(ref.current);
            setPosition((current) =>
                current.index === next.index &&
                current.total === next.total &&
                current.inLoop === next.inLoop
                    ? current
                    : next
            );
        };

        sync();

        const doc = ref.current?.ownerDocument ?? document;
        return watchDocument(doc, sync);
    }, []);

    const blockProps = useBlockProps({
        ref,
        className: [useBlockUi(), position.inLoop ? '' : 'is-outside-loop']
            .filter(Boolean)
            .join(' '),
        'data-start': String(start),
        'data-pad': String(padStart),
        'data-prefix': prefix,
        'data-suffix': suffix,
    });

    return (
        <>
            <Inspector>
                <Panel title={__('Numbering', 'jankx')} defaultOpen>
                    <Range
                        label={__('Start value', 'jankx')}
                        value={start}
                        min={0}
                        max={999}
                        step={1}
                        onChange={(value?: number) => setAttributes({ start: Number(value) || 0 })}
                        help={__('First number of the counter inside the loop.', 'jankx')}
                    />
                    <Range
                        label={__('Minimum digits', 'jankx')}
                        value={padStart}
                        min={0}
                        max={6}
                        step={1}
                        onChange={(value?: number) => setAttributes({ padStart: Math.max(0, Number(value) || 0) })}
                        help={__('Use 2 to render 01, 02, 03…', 'jankx')}
                    />
                    <Text
                        label={__('Prefix', 'jankx')}
                        value={prefix}
                        placeholder="#"
                        onChange={(value: string) => setAttributes({ prefix: value })}
                    />
                    <Text
                        label={__('Suffix', 'jankx')}
                        value={suffix}
                        placeholder="."
                        onChange={(value: string) => setAttributes({ suffix: value })}
                    />
                </Panel>
            </Inspector>

            <div {...blockProps}>
                {formatIndex(position.index, { start, padStart, prefix, suffix })}
            </div>
        </>
    );
}