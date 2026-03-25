import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

interface DropdownProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'left' | 'right';
}

export const Dropdown: React.FC<DropdownProps> = ({ trigger, children, align = 'left' }) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({
      top: rect.bottom + window.scrollY + 4,
      left: align === 'right' ? rect.right + window.scrollX - 160 : rect.left + window.scrollX,
    });
  }, [align]);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current && !triggerRef.current.contains(target) &&
        menuRef.current && !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleResize = () => setOpen(false);

    document.addEventListener('mousedown', handler);
    window.addEventListener('resize', handleResize);
    // Removed scroll listener that might close it prematurely in virtual lists
    
    return () => {
      document.removeEventListener('mousedown', handler);
      window.removeEventListener('resize', handleResize);
    };
  }, [open, updatePosition]);

  return (
    <>
      <div
        ref={triggerRef}
        onClick={(e) => {
          e.stopPropagation();
          updatePosition();
          setOpen(!open);
        }}
        className="inline-block cursor-pointer"
      >
        {trigger}
      </div>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="absolute z-[9999] min-w-[160px] rounded-lg border border-border bg-card p-1 shadow-2xl animate-fade-in"
            style={{ top: pos.top, left: pos.left }}
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking background of menu
          >
            {React.Children.map(children, (child) => {
              if (React.isValidElement(child)) {
                return React.cloneElement(child as React.ReactElement<any>, {
                  onClick: (e: React.MouseEvent) => {
                    if (child.props.onClick) child.props.onClick(e);
                    setOpen(false);
                  }
                });
              }
              return child;
            })}
          </div>,
          document.body
        )}
    </>
  );
};

interface DropdownItemProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  active?: boolean;
}

export const DropdownItem: React.FC<DropdownItemProps> = ({ children, onClick, active }) => (
  <button
    type="button"
    className={`flex w-full items-center rounded-md px-3 py-2 text-[11px] font-bold transition-all hover:bg-secondary ${
      active ? 'bg-secondary text-foreground' : 'text-muted-foreground'
    }`}
    onClick={onClick}
  >
    {children}
  </button>
);
