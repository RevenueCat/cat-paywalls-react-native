import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import {
  SlideToUnlock,
  hintText,
  type HintTexts,
  type SlideState,
} from '../components/SlideToUnlock';

const TEXTS: HintTexts = { idle: 'Slide', loading: 'Wait', success: 'Done', error: 'Failed' };
const TRACK_WIDTH = 300;
// The knob can travel the track minus its own width and the padding on both sides.
const MAX_OFFSET = TRACK_WIDTH - 48 - 12;

async function renderSlider(state: SlideState, onSlideCompleted = jest.fn()) {
  await render(
    <GestureHandlerRootView>
      <SlideToUnlock state={state} hintTexts={TEXTS} onSlideCompleted={onSlideCompleted} />
    </GestureHandlerRootView>,
  );
  const track = screen.getByRole('button');
  await act(async () => {
    fireEvent(track, 'layout', { nativeEvent: { layout: { width: TRACK_WIDTH, height: 60 } } });
  });
  return { track, onSlideCompleted };
}

function drag(translationX: number) {
  fireGestureHandler(getByGestureTestId('slide-to-unlock'), [
    { state: State.BEGAN, translationX: 0 },
    { state: State.ACTIVE, translationX: translationX / 2 },
    { state: State.ACTIVE, translationX },
    { state: State.END, translationX },
  ]);
}

describe('hintText', () => {
  it('maps every state to its text', () => {
    expect(hintText('idle', TEXTS)).toBe('Slide');
    expect(hintText('loading', TEXTS)).toBe('Wait');
    expect(hintText('success', TEXTS)).toBe('Done');
    expect(hintText('error', TEXTS)).toBe('Failed');
  });

  it('falls back to the loading text for success and error', () => {
    const texts = { idle: 'Slide', loading: 'Wait' };
    expect(hintText('success', texts)).toBe('Wait');
    expect(hintText('error', texts)).toBe('Wait');
  });
});

describe('SlideToUnlock', () => {
  it('completes when the knob is dragged to the end', async () => {
    const { onSlideCompleted } = await renderSlider('idle');
    await act(async () => drag(MAX_OFFSET));
    expect(onSlideCompleted).toHaveBeenCalledTimes(1);
  });

  it('springs back without completing when released before the threshold', async () => {
    const { onSlideCompleted } = await renderSlider('idle');
    await act(async () => drag(MAX_OFFSET * 0.5));
    expect(onSlideCompleted).not.toHaveBeenCalled();
  });

  it('completes through the accessibility action for screen reader users', async () => {
    const { track, onSlideCompleted } = await renderSlider('idle');
    fireEvent(track, 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(onSlideCompleted).toHaveBeenCalledTimes(1);
  });

  it('ignores the accessibility action while a purchase is running', async () => {
    const { track, onSlideCompleted } = await renderSlider('loading');
    fireEvent(track, 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(onSlideCompleted).not.toHaveBeenCalled();
    expect(screen.getByText('Wait')).toBeTruthy();
  });
});
