import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SettingsScreen from '../components/SettingsScreen';
import { loadFeedbackSettings, saveFeedbackSettings } from '../storage';
import { playCardFlip } from '../sounds';

describe('Vibration and page sound settings', () => {
  beforeEach(() => { localStorage.clear(); });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it('enables both by default and preserves independent settings', () => {
    expect(loadFeedbackSettings()).toEqual({ vibrations: true, pageSounds: true });
    saveFeedbackSettings({ vibrations: false, pageSounds: true });
    expect(loadFeedbackSettings()).toEqual({ vibrations: false, pageSounds: true });
  });

  it('saves both switches in the workshop and restores them on reopening', () => {
    const props = { categories: [], favorites: { id: 'fav', name: 'Kedvencek', color: '#fff', questions: [] },
      menus: [], onSaveCategories: vi.fn(), onSaveMenus: vi.fn(), onBack: vi.fn(), onResetData: vi.fn(),
      drawDelay: 0, onSaveDrawDelay: vi.fn(), backgroundPrices: {}, onSaveBackgroundPrice: vi.fn() };
    const view = render(<SettingsScreen {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Rezgés és lapozó hang' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Rezgések' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Lapozó hangok' }));
    expect(loadFeedbackSettings()).toEqual({ vibrations: false, pageSounds: false });
    view.unmount();
    render(<SettingsScreen {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Rezgés és lapozó hang' }));
    expect(screen.getByRole('checkbox', { name: 'Rezgések' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Lapozó hangok' })).not.toBeChecked();
  });

  it('gates vibration and audio independently for page feedback', () => {
    const vibrate = vi.fn();
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrate });
    const audio = vi.fn(function () { throw new Error('Stop after detecting audio creation'); });
    vi.stubGlobal('AudioContext', audio);
    saveFeedbackSettings({ vibrations: true, pageSounds: false });
    playCardFlip();
    expect(vibrate).toHaveBeenCalledWith(35);
    expect(audio).not.toHaveBeenCalled();
    vibrate.mockClear();
    saveFeedbackSettings({ vibrations: false, pageSounds: true });
    playCardFlip();
    expect(vibrate).not.toHaveBeenCalled();
    expect(audio).toHaveBeenCalledTimes(1);
    audio.mockClear();
    saveFeedbackSettings({ vibrations: false, pageSounds: false });
    playCardFlip();
    expect(vibrate).not.toHaveBeenCalled();
    expect(audio).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});