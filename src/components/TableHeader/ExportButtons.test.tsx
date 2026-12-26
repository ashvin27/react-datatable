import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ExportButtons } from './ExportButtons';
import { type ButtonConfig, type ExtraButton } from '../../types';
import { defaultConfig } from '../../config/defaultConfig';

const none: ButtonConfig = { excel: false, csv: false, print: false, extra: false };

function setup(button: Partial<ButtonConfig>, extraButtons?: ExtraButton[]) {
  const handlers = { onExcel: vi.fn(), onCsv: vi.fn(), onPrint: vi.fn() };
  const utils = render(
    <ExportButtons
      button={{ ...none, ...button }}
      labels={defaultConfig.language.button}
      extraButtons={extraButtons}
      {...handlers}
    />,
  );
  const tools = utils.container.querySelector('.asrt-export')!;
  return { ...utils, ...handlers, tools };
}

describe('ExportButtons', () => {
  it('renders nothing inside .asrt-export by default', () => {
    expect(setup({}).tools.children).toHaveLength(0);
  });

  it('renders the export buttons and forwards clicks', () => {
    const { tools, onExcel, onCsv, onPrint } = setup({ excel: true, csv: true, print: true });
    expect(tools.children).toHaveLength(3);
    for (const b of Array.from(tools.querySelectorAll('button'))) {
      expect(b).toHaveAttribute('type', 'button');
    }
    fireEvent.click(screen.getByTitle('Export to Excel'));
    fireEvent.click(screen.getByTitle('Export to CSV'));
    fireEvent.click(screen.getByTitle('Print'));
    expect(screen.getByTitle('Export to Excel')).toHaveClass('asrt-export__button--excel');
    expect(onExcel).toHaveBeenCalledTimes(1);
    expect(onCsv).toHaveBeenCalledTimes(1);
    expect(onPrint).toHaveBeenCalledTimes(1);
  });

  it('extra buttons are gated by button.extra', () => {
    const onClick = vi.fn();
    const onDoubleClick = vi.fn();
    const extra: ExtraButton[] = [
      { className: 'btn x-btn', title: 'Extra', children: <span>Go</span>, onClick, onDoubleClick },
    ];
    const a = setup({}, extra);
    expect(screen.queryByTitle('Extra')).toBeNull();
    a.unmount();

    setup({ extra: true }, extra);
    const btn = screen.getByTitle('Extra');
    expect(btn.className).toBe('btn x-btn');
    expect(btn).toHaveTextContent('Go');
    fireEvent.click(btn);
    fireEvent.doubleClick(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDoubleClick).toHaveBeenCalledTimes(1);
  });

  it('extra button default className/title', () => {
    setup({ extra: true }, [{}]);
    expect(screen.getByTitle('Export to PDF').className).toBe(
      'asrt-export__button asrt-export__button--extra',
    );
  });
});
