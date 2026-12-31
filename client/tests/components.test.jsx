import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { api, useApi } from '../src/lib/api';
import { useAuth } from '../src/lib/auth';
import VoteButton from '../src/components/VoteButton';
import NewIdea from '../src/pages/NewIdea';
import Prioritize from '../src/pages/Prioritize';

vi.mock('../src/lib/api', () => ({ api: vi.fn(), useApi: vi.fn() }));
vi.mock('../src/lib/auth', () => ({ useAuth: vi.fn() }));

const renderPage = (page) => render(<MemoryRouter>{page}</MemoryRouter>);

beforeEach(() => {
  vi.resetAllMocks();
  useAuth.mockReturnValue({ user: { name: 'Ana', role: 'user' } });
});

test('VoteButton adds a vote and shows the new count', async () => {
  api.mockResolvedValue({ voted: true, voteCount: 5 });
  renderPage(<VoteButton idea={{ _id: 'a', title: 'Dark mode', status: 'open', voted: false, voteCount: 4 }} />);
  await userEvent.click(screen.getByRole('button'));
  expect(api).toHaveBeenCalledWith('/ideas/a/vote', { method: 'PUT' });
  expect(screen.getByRole('button', { pressed: true })).toHaveTextContent('5');
});

test('VoteButton is disabled once an idea has shipped', () => {
  renderPage(<VoteButton idea={{ _id: 'a', title: 'Dark mode', status: 'shipped', voted: true, voteCount: 4 }} />);
  expect(screen.getByRole('button')).toBeDisabled();
});

test('NewIdea suggests similar ideas while typing', async () => {
  api.mockResolvedValue([{ _id: 'b', title: 'Night theme', status: 'open', voteCount: 3, score: 0.62 }]);
  renderPage(<NewIdea />);
  await userEvent.type(screen.getByLabelText('Title'), 'Dark theme');
  expect(await screen.findByText('Night theme')).toBeInTheDocument();
  expect(screen.getByText(/62% similar/)).toBeInTheDocument();
  await waitFor(() => expect(api).toHaveBeenCalledTimes(1));
});

test('Prioritize shows the new rank before saving', async () => {
  const rice = { reach: 10, impact: 1, confidence: 100, effort: 1 };
  useApi.mockReturnValue({
    data: [
      { _id: 'a', title: 'First', suggestedReach: 10, rice: { ...rice, score: 10 } },
      { _id: 'b', title: 'Second', suggestedReach: 8, rice: { ...rice, reach: 8, score: 8 } },
    ],
  });
  renderPage(<Prioritize />);
  await userEvent.click(screen.getByRole('button', { name: /Second/ }));
  expect(screen.getByText('Stays at rank 2')).toBeInTheDocument();
  await userEvent.selectOptions(screen.getByLabelText('Impact'), '2');
  expect(screen.getByText('Rank 2 would become 1')).toBeInTheDocument();
  expect(api).not.toHaveBeenCalled();
});
