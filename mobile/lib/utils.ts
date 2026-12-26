import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Tells the class merger about our own fonts and leaf corners, so later classes still win.
const merge = extendTailwindMerge<'leaf'>({
  extend: {
    theme: { font: ['body', 'strong', 'title'] },
    classGroups: { leaf: ['leaf', 'leaf-sm', 'leaf-xs'] },
    conflictingClassGroups: { leaf: ['rounded'], rounded: ['leaf'] },
  },
});

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
