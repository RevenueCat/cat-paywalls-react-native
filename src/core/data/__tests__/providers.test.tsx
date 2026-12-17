import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render } from '@testing-library/react-native';

import { BookmarksProvider, useBookmarks } from '../BookmarksProvider';
import { ReadingTrackerProvider, useReadingTracker } from '../ReadingTrackerProvider';

type Bookmarks = ReturnType<typeof useBookmarks>;
type Reading = ReturnType<typeof useReadingTracker>;

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

async function renderBookmarks() {
  const api: { current?: Bookmarks } = {};
  function Probe() {
    api.current = useBookmarks();
    return null;
  }
  await render(
    <BookmarksProvider>
      <Probe />
    </BookmarksProvider>,
  );
  return api;
}

async function renderReading() {
  const api: { current?: Reading } = {};
  function Probe() {
    api.current = useReadingTracker();
    return null;
  }
  await render(
    <ReadingTrackerProvider>
      <Probe />
    </ReadingTrackerProvider>,
  );
  return api;
}

it('keeps existing bookmarks when one save fails', async () => {
  const api = await renderBookmarks();
  await act(() => api.current!.setBookmarked('A', true));
  await act(() => api.current!.setBookmarked('B', true));
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));
  await act(() => api.current!.setBookmarked('C', true));
  expect([...api.current!.bookmarkedTitles]).toEqual(['A', 'B']);

  await act(() => api.current!.setBookmarked('D', true));
  expect(JSON.parse((await AsyncStorage.getItem('bookmarked_articles'))!)).toEqual(['A', 'B', 'D']);
});

it('keeps counting reads when one save fails', async () => {
  const api = await renderReading();
  await act(async () => void (await api.current!.recordRead('A')));
  await act(async () => void (await api.current!.recordRead('B')));
  jest.mocked(AsyncStorage.multiSet).mockRejectedValueOnce(new Error('disk full'));
  await act(async () => void (await api.current!.recordRead('C')));

  let count = 0;
  await act(async () => {
    count = await api.current!.recordRead('D');
  });
  expect(count).toBe(4);
  expect(api.current!.todayReadCount).toBe(4);
  expect(JSON.parse((await AsyncStorage.getItem('read_articles_today'))!)).toEqual([
    'A',
    'B',
    'C',
    'D',
  ]);
});
