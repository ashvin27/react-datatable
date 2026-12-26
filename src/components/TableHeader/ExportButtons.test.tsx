import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ExportButtons } from './ExportButtons';
import { type ReactNode } from 'react';
import { type ExportConfig, type ExtraButton } from '../../types';
import { defaultConfig } from '../../config/defaultConfig';

type Buttons = Pick<ExportConfig, 'excel' | 'csv' | 'print'>;
const none: Buttons = { excel: false, csv: false, print: false };

function setup(buttons: Partial<Buttons>, extraButtons?: ExtraButton[], actions?: ReactNode) {
  const handlers = { onExcel: vi.fn(), onCsv: vi.fn(), onPrint: vi.fn() };
  const utils = render(
    <ExportButtons
      buttons={{ ...none, ...buttons }}
      labels={defaultConfig.language.export}
      extraButtons={extraButtons}
      actions={actions}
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

  it('renders extra buttons whenever they are given', () => {
    const onClick = vi.fn();
    const onDoubleClick = vi.fn();
    const extra: ExtraButton[] = [
      { className: 'btn x-btn', title: 'Extra', children: <span>Go</span>, onClick, onDoubleClick },
    ];
    setup({}, extra);
    const btn = screen.getByTitle('Extra');
    expect(btn.className).toBe('btn x-btn');
    expect(btn).toHaveTextContent('Go');
    fireEvent.click(btn);
    fireEvent.doubleClick(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDoubleClick).toHaveBeenCalledTimes(1);
  });

  it('extra button default className, and no made-up title', () => {
    const { tools } = setup({}, [{}]);
    const btn = tools.querySelector('button')!;
    expect(btn.className).toBe('asrt-export__button asrt-export__button--extra');
    expect(btn).not.toHaveAttribute('title');
  });

  it('renders toolbar actions after the buttons', () => {
    const { tools } = setup({ csv: true }, undefined, <a href="/new">New</a>);
    expect(tools.lastElementChild).toHaveTextContent('New');
  });
});
