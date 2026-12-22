import { storedBooleanPropWithEffect } from 'lib/storage';
import type { TreeNode } from 'lib/tree/types';
import { enter } from 'lib/view';

export type WikiTheory = (nodes: TreeNode[]) => void;

export function wikiToggleBox() {
  $('#wikibook-field').each(function (this: HTMLElement) {
    const box = this;

    const state = storedBooleanPropWithEffect('analyse.wikibooks.display', true, value =>
      box.classList.toggle('toggle-box--toggle-off', value),
    );

    const toggle = () => state(!state());

    if (!state()) box.classList.add('toggle-box--toggle-off');

    $(box).children('legend').on('click', toggle).on('keypress', enter(toggle));
  });
}

export default function wikiTheory(): WikiTheory {
  wikiClear(); // disable wiki display initially
  return wikiClear;
}

export function wikiClear() {
  $('.analyse__wiki').toggleClass('empty', true);
}
