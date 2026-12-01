import { render, screen } from '@testing-library/react-native';

import { QuotaBanner, quotaBannerText } from '../components/QuotaBanner';

describe('quotaBannerText', () => {
  it.each([
    [0, '0 / 3 free articles read today'],
    [2, '2 / 3 free articles read today'],
    [3, 'Daily limit reached · Subscribe for unlimited access'],
    [5, 'Daily limit reached · Subscribe for unlimited access'],
  ])('count %i', (count, expected) => {
    expect(quotaBannerText(count)).toBe(expected);
  });
});

it('renders the limit message once the quota is used up', async () => {
  await render(<QuotaBanner count={3} />);
  expect(screen.getByText('Daily limit reached · Subscribe for unlimited access')).toBeTruthy();
});
